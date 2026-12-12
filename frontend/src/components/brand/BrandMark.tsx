import { Link } from "react-router-dom";

/** Logo SIMDATA untuk halaman publik dan autentikasi. */
export function BrandMark() {
  return (
    <Link
      to="/"
      aria-label="SIMDATA Kabupaten Pekalongan"
      className="inline-flex min-h-11 items-center rounded-md"
    >
      <img
        src="/simdata-pekalongan-logo.png"
        alt=""
        className="h-12 w-[168px] object-contain"
      />
    </Link>
  );
}
