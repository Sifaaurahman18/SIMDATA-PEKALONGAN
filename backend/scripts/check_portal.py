"""Pemeriksaan awal portal Satu Data Kabupaten Pekalongan (Tahap 0).

Tujuan: mengetahui teknologi portal (CKAN atau bukan), field metadata yang tersedia, dan
aturan robots.txt, SEBELUM menulis pengambil data sungguhan.

Prinsip akses sopan:
- User-Agent jelas, jeda minimal 1 detik antarpermintaan, timeout.
- robots.txt dibaca lebih dulu; URL yang dilarang tidak diminta.
- Setiap respons disimpan ke data/raw/portal_check/. Jika file sudah ada, dipakai ulang
  (tidak mengunduh ulang) kecuali dijalankan dengan --refresh.

Jalankan dari folder backend/:
    .venv/bin/python scripts/check_portal.py            # pakai cache jika ada
    .venv/bin/python scripts/check_portal.py --refresh  # paksa unduh ulang
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from collections import Counter
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse
from urllib.robotparser import RobotFileParser

import httpx

BASE_URL = "https://data.pekalongankab.go.id"
USER_AGENT = "SIMDATA-Pekalongan-Prototype/0.1 (keperluan magang)"
MIN_DELAY_SECONDS = 1.0
TIMEOUT_SECONDS = 20.0
MAX_HTML_PAGES = 2

PROJECT_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_DIR = PROJECT_ROOT / "data" / "raw" / "portal_check"


@dataclass
class FetchResult:
    url: str
    status: int | None
    content_type: str
    text: str
    from_cache: bool
    error: str | None = None

    def json(self) -> Any | None:
        try:
            return json.loads(self.text)
        except (json.JSONDecodeError, TypeError):
            return None


@dataclass
class PoliteClient:
    """Klien HTTP dengan jeda, robots.txt, dan cache berkas."""

    refresh: bool
    robots: RobotFileParser | None = None
    _last_request: float = 0.0
    log: list[dict[str, Any]] = field(default_factory=list)

    def __post_init__(self) -> None:
        self._client = httpx.Client(
            headers={"User-Agent": USER_AGENT, "Accept": "application/json, text/html;q=0.9"},
            timeout=TIMEOUT_SECONDS,
            follow_redirects=True,
        )

    def close(self) -> None:
        self._client.close()

    def allowed(self, url: str) -> bool:
        return self.robots is None or self.robots.can_fetch(USER_AGENT, url)

    @staticmethod
    def _cached_ok(meta_file: Path) -> bool:
        """Cache hanya dipakai jika ada dan permintaan sebelumnya mendapat respons HTTP."""
        if not meta_file.exists():
            return False
        return json.loads(meta_file.read_text()).get("status") is not None

    def get(self, path: str, cache_name: str, check_robots: bool = True) -> FetchResult:
        url = urljoin(BASE_URL, path)
        cache_file = OUTPUT_DIR / cache_name
        meta_file = cache_file.with_suffix(cache_file.suffix + ".meta.json")

        if not self.refresh and cache_file.exists() and self._cached_ok(meta_file):
            meta = json.loads(meta_file.read_text())
            result = FetchResult(
                url=url,
                status=meta.get("status"),
                content_type=meta.get("content_type", ""),
                text=cache_file.read_text(encoding="utf-8", errors="replace"),
                from_cache=True,
                error=meta.get("error"),
            )
            self._record(result)
            return result

        if check_robots and not self.allowed(url):
            result = FetchResult(url, None, "", "", False, error="dilarang oleh robots.txt")
            self._record(result)
            return result

        wait = MIN_DELAY_SECONDS - (time.monotonic() - self._last_request)
        if wait > 0:
            time.sleep(wait)
        try:
            response = self._client.get(url)
            result = FetchResult(
                url=str(response.url),
                status=response.status_code,
                content_type=response.headers.get("content-type", ""),
                text=response.text,
                from_cache=False,
            )
        except httpx.HTTPError as exc:
            result = FetchResult(url, None, "", "", False, error=f"{type(exc).__name__}: {exc}")
        finally:
            self._last_request = time.monotonic()

        if result.status is None:
            # Kegagalan jaringan tidak disimpan ke cache agar percobaan berikutnya mengulang.
            self._record(result)
            return result
        cache_file.write_text(result.text, encoding="utf-8")
        meta_file.write_text(
            json.dumps(
                {
                    "url": result.url,
                    "status": result.status,
                    "content_type": result.content_type,
                    "error": result.error,
                    "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
                },
                indent=2,
            )
        )
        self._record(result)
        return result

    def _record(self, result: FetchResult) -> None:
        self.log.append(
            {
                "url": result.url,
                "status": result.status,
                "content_type": result.content_type,
                "from_cache": result.from_cache,
                "error": result.error,
                "bytes": len(result.text),
            }
        )
        source = "cache" if result.from_cache else "jaringan"
        status = result.status if result.status is not None else result.error
        print(f"  [{source}] {status}  {result.url}")


# ---------------------------------------------------------------------------
# robots.txt
# ---------------------------------------------------------------------------


def check_robots(client: PoliteClient) -> dict[str, Any]:
    print("1. robots.txt")
    result = client.get("/robots.txt", "robots.txt", check_robots=False)
    summary: dict[str, Any] = {"status": result.status, "error": result.error, "rules": []}
    if result.status == 200 and "html" not in result.content_type.lower():
        parser = RobotFileParser()
        parser.parse(result.text.splitlines())
        client.robots = parser
        summary["rules"] = [
            line.strip()
            for line in result.text.splitlines()
            if line.strip() and not line.strip().startswith("#")
        ]
        summary["crawl_delay"] = parser.crawl_delay(USER_AGENT)
        summary["allowed"] = {
            path: parser.can_fetch(USER_AGENT, urljoin(BASE_URL, path))
            for path in ["/dataset", "/api/3/action/package_search", "/organization"]
        }
        delay = summary["crawl_delay"]
        if delay and float(delay) > MIN_DELAY_SECONDS:
            print(f"  robots.txt meminta Crawl-delay {delay} detik; dipatuhi.")
            globals()["MIN_DELAY_SECONDS"] = float(delay)
    else:
        summary["note"] = "robots.txt tidak tersedia atau bukan teks biasa; tidak ada aturan."
    return summary


# ---------------------------------------------------------------------------
# CKAN
# ---------------------------------------------------------------------------

CKAN_ENDPOINTS = {
    "status_show": "/api/3/action/status_show",
    "package_search": "/api/3/action/package_search?rows=1",
    "organization_list": "/api/3/action/organization_list",
}


def ckan_success(result: FetchResult) -> Any | None:
    data = result.json()
    if isinstance(data, dict) and data.get("success") is True:
        return data.get("result")
    return None


def check_ckan(client: PoliteClient) -> dict[str, Any]:
    print("2. Endpoint CKAN")
    responses = {
        name: client.get(path, f"ckan_{name}.json") for name, path in CKAN_ENDPOINTS.items()
    }
    results = {name: ckan_success(res) for name, res in responses.items()}
    is_ckan = any(value is not None for value in results.values())
    summary: dict[str, Any] = {
        "is_ckan": is_ckan,
        "endpoints": {
            name: {
                "url": res.url,
                "status": res.status,
                "content_type": res.content_type,
                "ckan_success": results[name] is not None,
                "error": res.error,
                "body_start": res.text[:200],
            }
            for name, res in responses.items()
        },
    }
    if not is_ckan:
        return summary

    print("3. Detail CKAN")
    status = results["status_show"] or {}
    summary["ckan_version"] = status.get("ckan_version")
    summary["extensions"] = status.get("extensions")

    search = results["package_search"] or {}
    summary["total_datasets"] = search.get("count")
    sample = (search.get("results") or [None])[0]
    if sample:
        # package_show memberi metadata paling lengkap untuk satu dataset.
        show = client.get(
            f"/api/3/action/package_show?id={sample['name']}", "ckan_package_show_sample.json"
        )
        sample = ckan_success(show) or sample
        summary["sample_dataset"] = describe_dataset(sample)

    summary["organization_names"] = results["organization_list"]

    # Satu permintaan facet memberi jumlah dataset per OPD dan per format resource.
    facets = client.get(
        '/api/3/action/package_search?rows=0&facet.field=["organization","res_format","groups"]'
        "&facet.limit=-1",
        "ckan_facets.json",
    )
    facet_result = ckan_success(facets) or {}
    facet_fields = facet_result.get("facets", {})
    summary["datasets_per_organization"] = dict(
        sorted(facet_fields.get("organization", {}).items(), key=lambda kv: -kv[1])
    )
    summary["resource_formats"] = dict(
        sorted(facet_fields.get("res_format", {}).items(), key=lambda kv: -kv[1])
    )
    summary["datasets_per_group"] = dict(
        sorted(facet_fields.get("groups", {}).items(), key=lambda kv: -kv[1])
    )
    return summary


def describe_dataset(pkg: dict[str, Any]) -> dict[str, Any]:
    """Ringkas struktur satu dataset CKAN: field apa saja, contoh nilainya."""

    def preview(value: Any) -> Any:
        if isinstance(value, str):
            return value[:160]
        if isinstance(value, list):
            return f"list[{len(value)}]"
        if isinstance(value, dict):
            return f"dict[{len(value)}]"
        return value

    resources = pkg.get("resources") or []
    return {
        "top_level_fields": {key: preview(value) for key, value in pkg.items()},
        "organization": {k: preview(v) for k, v in (pkg.get("organization") or {}).items()},
        "groups": [g.get("display_name") or g.get("name") for g in pkg.get("groups") or []],
        "tags": [t.get("display_name") or t.get("name") for t in pkg.get("tags") or []],
        "extras": {e.get("key"): preview(e.get("value")) for e in pkg.get("extras") or []},
        "resource_count": len(resources),
        "resource_fields": sorted({key for r in resources for key in r}),
        "resources": [
            {
                k: preview(r.get(k))
                for k in (
                    "name",
                    "format",
                    "url",
                    "created",
                    "last_modified",
                    "metadata_modified",
                    "size",
                    "mimetype",
                    "datastore_active",
                )
            }
            for r in resources[:5]
        ],
    }


# ---------------------------------------------------------------------------
# HTML (cadangan jika bukan CKAN)
# ---------------------------------------------------------------------------


class StructureParser(HTMLParser):
    """Mengumpulkan tautan, judul, dan meta untuk menebak struktur halaman."""

    def __init__(self) -> None:
        super().__init__()
        self.links: list[dict[str, str]] = []
        self.headings: list[str] = []
        self.meta: dict[str, str] = {}
        self.class_counter: Counter[str] = Counter()
        self._heading_tag: str | None = None
        self._heading_text: list[str] = []
        self._current_link: dict[str, str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {k: v or "" for k, v in attrs}
        for cls in attributes.get("class", "").split():
            self.class_counter[f"{tag}.{cls}"] += 1
        if tag == "a" and attributes.get("href"):
            self._current_link = {
                "href": attributes["href"],
                "class": attributes.get("class", ""),
                "text": "",
            }
        elif tag in {"h1", "h2", "h3", "h4"}:
            self._heading_tag, self._heading_text = tag, []
        elif tag == "meta" and (attributes.get("name") or attributes.get("property")):
            self.meta[attributes.get("name") or attributes["property"]] = attributes.get(
                "content", ""
            )[:160]

    def handle_endtag(self, tag: str) -> None:
        if tag == "a" and self._current_link is not None:
            self._current_link["text"] = " ".join(self._current_link["text"].split())[:120]
            self.links.append(self._current_link)
            self._current_link = None
        elif tag == self._heading_tag:
            self.headings.append(f"{tag}: {' '.join(''.join(self._heading_text).split())[:120]}")
            self._heading_tag = None

    def handle_data(self, data: str) -> None:
        if self._current_link is not None:
            self._current_link["text"] += data
        if self._heading_tag:
            self._heading_text.append(data)


MONTHS = "Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec"
DATE_PATTERN = re.compile(
    r"\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}"
    r"|\d{4}-\d{2}-\d{2}"
    rf"|\d{{1,2}} ({MONTHS})[a-z]* \d{{4}})\b"
)


def check_html(client: PoliteClient, first_path: str = "/dataset") -> dict[str, Any]:
    print("3. Struktur HTML /dataset (maks. 2 halaman)")
    pages: list[dict[str, Any]] = []
    path: str | None = first_path
    for index in range(1, MAX_HTML_PAGES + 1):
        if path is None:
            break
        result = client.get(path, f"html_dataset_page{index}.html")
        parser = StructureParser()
        parser.feed(result.text)
        host = urlparse(BASE_URL).netloc
        links = parser.links
        dataset_links = [link for link in links if re.search(r"/dataset/[^/?#]+", link["href"])]
        download_links = [
            link
            for link in links
            if re.search(r"\.(csv|xlsx?|json|pdf|zip)(\?|$)|/download", link["href"], re.I)
        ]
        pagination_links = [link for link in links if re.search(r"[?&]page=\d+", link["href"])]
        pages.append(
            {
                "url": result.url,
                "status": result.status,
                "title_meta": parser.meta,
                "headings": parser.headings[:15],
                "dataset_link_count": len(dataset_links),
                "dataset_link_examples": dataset_links[:8],
                "download_link_examples": download_links[:8],
                "pagination_link_examples": pagination_links[:8],
                "date_strings_found": sorted(
                    {m.group(0) for m in DATE_PATTERN.finditer(result.text)}
                )[:15],
                "frequent_classes": parser.class_counter.most_common(25),
                "external_hosts": sorted(
                    {
                        urlparse(link["href"]).netloc
                        for link in links
                        if urlparse(link["href"]).netloc not in ("", host)
                    }
                )[:15],
            }
        )
        next_page = next(
            (link["href"] for link in pagination_links if re.search(r"[?&]page=2\b", link["href"])),
            None,
        )
        path = next_page if index == 1 else None
    return {"pages": pages}


# ---------------------------------------------------------------------------


def main() -> int:
    arg_parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    arg_parser.add_argument("--refresh", action="store_true", help="abaikan cache, unduh ulang")
    args = arg_parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    client = PoliteClient(refresh=args.refresh)
    report: dict[str, Any] = {
        "base_url": BASE_URL,
        "user_agent": USER_AGENT,
        "checked_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    try:
        report["robots"] = check_robots(client)
        report["ckan"] = check_ckan(client)
        if not report["ckan"]["is_ckan"]:
            report["html"] = check_html(client)
    finally:
        client.close()
    report["requests"] = client.log

    summary_file = OUTPUT_DIR / "summary.json"
    summary_file.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nRingkasan disimpan di {summary_file.relative_to(PROJECT_ROOT)}")
    reachable = any(entry["status"] is not None for entry in client.log)
    report["portal_reachable"] = reachable
    summary_file.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    if not reachable:
        print("Portal TIDAK DAPAT DIJANGKAU: semua permintaan gagal di tingkat jaringan.")
        print("Status CKAN tidak dapat diperiksa. Lihat docs/temuan-portal.md.")
        return 1
    print(f"CKAN: {'ya' if report['ckan']['is_ckan'] else 'tidak terdeteksi'}")
    if report["ckan"].get("total_datasets") is not None:
        print(f"Total dataset: {report['ckan']['total_datasets']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
