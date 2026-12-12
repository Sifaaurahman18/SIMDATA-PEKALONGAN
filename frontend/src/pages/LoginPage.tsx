import { AxiosError } from "axios";
import { AlertCircle, Clock } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApproverContact } from "../components/auth/ApproverContact";
import { AuthLayout } from "../components/layout/AuthLayout";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/Field";
import { PasswordInput } from "../components/ui/PasswordInput";
import { api, describeAuthError } from "../lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<"pending" | "disabled" | null>(null);

  // Hanya terima tujuan internal agar tidak bisa dipakai untuk open redirect.
  const from = (location.state as { from?: string } | null)?.from;
  const target = from?.startsWith("/app") ? from : "/app";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setBlocked(null);
    try {
      await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });
      setPassword("");
      navigate(target, { replace: true });
    } catch (err) {
      const detail =
        err instanceof AxiosError
          ? (err.response?.data as { detail?: string } | undefined)?.detail
          : undefined;
      if (detail === "account_pending") setBlocked("pending");
      else if (detail === "account_disabled") setBlocked("disabled");
      else setError(describeAuthError(err));
      setPassword("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Masuk ke SIMDATA"
      description="Gunakan akun yang sudah disetujui Admin Diskominfo."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {error && (
          <div
            role="alert"
            className="flex gap-2 rounded-md bg-danger-bg px-3 py-2.5 text-sm text-danger-fg"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}
        {blocked && (
          <div
            role="status"
            className="flex gap-2 rounded-md bg-primary-50 px-3 py-2.5 text-sm text-fg"
          >
            <Clock
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-primary-600"
            />
            {blocked === "pending"
              ? "Kata sandi Anda benar, tetapi akun masih menunggu persetujuan Admin. Anda bisa masuk setelah disetujui."
              : "Akun Anda sedang dinonaktifkan. Hubungi penanggung jawab di bawah untuk mengaktifkannya kembali."}
          </div>
        )}
        <TextInput
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          inputMode="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordInput
          label="Kata sandi"
          name="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button
          type="submit"
          loading={submitting}
          disabled={!email || !password}
          className="w-full rounded-full"
        >
          Masuk
        </Button>
        {blocked && <ApproverContact />}
        <p className="text-sm text-fg-secondary">
          Lupa kata sandi? Hubungi Admin Diskominfo untuk pengaturan ulang.
        </p>
      </form>
      <p className="mt-8 border-t border-border pt-6 text-sm text-fg-secondary">
        Belum punya akun?{" "}
        <Link
          to="/daftar"
          className="font-medium text-primary-600 underline-offset-2 hover:underline"
        >
          Ajukan pendaftaran
        </Link>
      </p>
    </AuthLayout>
  );
}
