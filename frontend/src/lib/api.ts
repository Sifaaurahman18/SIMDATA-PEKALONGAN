import axios, { AxiosError } from "axios";

/**
 * Klien API. Sesi disimpan backend dalam cookie httpOnly, jadi token tidak pernah
 * disentuh JavaScript (tidak ada localStorage). Cookie CSRF dikirim balik lewat header.
 */
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15000,
  xsrfCookieName: "simdata_csrf",
  xsrfHeaderName: "X-CSRF-Token",
});

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// Permintaan non-GET butuh cookie CSRF; minta dulu ke backend bila belum ada.
api.interceptors.request.use(async (config) => {
  const method = (config.method ?? "get").toLowerCase();
  if (method !== "get" && !readCookie("simdata_csrf")) {
    await axios.get("/api/auth/csrf", { withCredentials: true });
  }
  return config;
});

// Cookie CSRF basi/tidak cocok (mis. sisa sesi lama): ambil yang baru lalu ulangi sekali.
api.interceptors.response.use(undefined, async (error: unknown) => {
  if (error instanceof AxiosError && error.config) {
    const config = error.config as typeof error.config & {
      _csrfRetry?: boolean;
    };
    const detail = (error.response?.data as { detail?: unknown } | undefined)
      ?.detail;
    if (
      error.response?.status === 403 &&
      detail === "Token CSRF tidak valid" &&
      !config._csrfRetry
    ) {
      config._csrfRetry = true;
      await axios.get("/api/auth/csrf", { withCredentials: true });
      return api.request(config);
    }
  }
  return Promise.reject(error);
});

/** Pesan galat yang aman ditampilkan. Sengaja umum agar tidak membocorkan akun mana yang ada. */
export function describeAuthError(error: unknown): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    if (!error.response)
      return "Layanan belum dapat dihubungi. Coba lagi beberapa saat lagi.";
    if (status === 429)
      return "Terlalu banyak percobaan. Tunggu 15 menit sebelum mencoba lagi.";
    if (status === 401 || status === 400) return "Email atau kata sandi salah.";
    if (status === 403)
      return "Permintaan ditolak. Muat ulang halaman lalu coba lagi.";
    const detail = (error.response.data as { detail?: unknown } | undefined)
      ?.detail;
    if (detail === "email_domain_not_allowed")
      return "Gunakan email dinas Kabupaten Pekalongan. Email pribadi atau domain lain tidak diterima.";
    if (status === 422)
      return "Data belum valid. Periksa email dan syarat kata sandi.";
  }
  return "Terjadi kesalahan. Coba lagi.";
}
