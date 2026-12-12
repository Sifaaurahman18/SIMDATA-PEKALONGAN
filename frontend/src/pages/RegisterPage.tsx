import { AlertCircle, CheckCircle2, Circle, MailCheck } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ApproverContact } from "../components/auth/ApproverContact";
import { AuthLayout } from "../components/layout/AuthLayout";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/Field";
import { PasswordInput } from "../components/ui/PasswordInput";
import { api, describeAuthError } from "../lib/api";
import { cn } from "../lib/cn";
import { isPasswordValid, passwordRules } from "../lib/password";

interface FormState {
  fullName: string;
  email: string;
  unit: string;
  password: string;
  confirmPassword: string;
  agreed: boolean;
}

const initialForm: FormState = {
  fullName: "",
  email: "",
  unit: "",
  password: "",
  confirmPassword: "",
  agreed: false,
};

export default function RegisterPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const passwordOk = isPasswordValid(form.password);
  const confirmOk =
    form.confirmPassword.length > 0 && form.confirmPassword === form.password;
  const canSubmit =
    form.fullName.trim() &&
    form.email.trim() &&
    form.unit.trim() &&
    passwordOk &&
    confirmOk &&
    form.agreed;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.post("/auth/register", {
        full_name: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        unit: form.unit.trim(),
        password: form.password,
      });
      setForm(initialForm);
      setDone(true);
    } catch (err) {
      setError(describeAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <AuthLayout
        title="Permohonan terkirim"
        description="Akun Anda menunggu persetujuan Admin Diskominfo."
      >
        <div className="flex gap-3 rounded-lg bg-primary-50 p-4 text-sm text-fg">
          <MailCheck aria-hidden className="size-5 shrink-0 text-primary-600" />
          <p>
            Permohonan Anda sudah masuk antrean. Akun{" "}
            <strong>belum bisa dipakai masuk</strong> sampai Admin
            menyetujuinya.
          </p>
        </div>
        <ol className="mt-5 flex flex-col gap-3 text-sm text-fg-secondary">
          <li className="flex gap-3">
            <CheckCircle2
              aria-hidden
              className="size-5 shrink-0 text-success-fg"
            />
            <span className="text-fg">Permohonan terkirim</span>
          </li>
          <li className="flex gap-3">
            <Circle aria-hidden className="size-5 shrink-0 text-primary-600" />
            Admin Diskominfo meninjau dan menyetujui akun
          </li>
          <li className="flex gap-3">
            <Circle aria-hidden className="size-5 shrink-0" />
            Anda masuk di halaman Masuk dan langsung diarahkan ke aplikasi
          </li>
        </ol>
        <div className="mt-6">
          <ApproverContact />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            to="/masuk"
            className="inline-flex min-h-11 items-center rounded-full bg-primary-600 px-5 text-sm font-medium text-white hover:bg-primary-700"
          >
            Ke halaman Masuk
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary-600 hover:underline"
          >
            Kembali ke beranda
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Ajukan akun"
      description="Akun aktif setelah diverifikasi Admin. Peran awal: Viewer (hanya melihat)."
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
        <TextInput
          label="Nama lengkap"
          name="name"
          autoComplete="name"
          required
          maxLength={120}
          value={form.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          error={touched && !form.fullName.trim() ? "Wajib diisi." : undefined}
        />
        <TextInput
          label="Email instansi"
          hint="Wajib email dinas, contoh: nama@pekalongankab.go.id"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          error={touched && !form.email.trim() ? "Wajib diisi." : undefined}
        />
        <TextInput
          label="Unit kerja / OPD"
          name="unit"
          autoComplete="organization"
          required
          maxLength={120}
          hint="Contoh: Diskominfo, Bappeda, Dinas Kesehatan"
          value={form.unit}
          onChange={(e) => update("unit", e.target.value)}
          error={touched && !form.unit.trim() ? "Wajib diisi." : undefined}
        />
        <div className="flex flex-col gap-2">
          <PasswordInput
            label="Kata sandi"
            name="new-password"
            autoComplete="new-password"
            required
            maxLength={128}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={
              touched && !passwordOk
                ? "Kata sandi belum memenuhi semua syarat."
                : undefined
            }
          />
          <ul
            aria-label="Syarat kata sandi"
            className="grid grid-cols-1 gap-1 sm:grid-cols-2"
          >
            {passwordRules.map((rule) => {
              const ok = rule.test(form.password);
              const Icon = ok ? CheckCircle2 : Circle;
              return (
                <li
                  key={rule.id}
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    ok ? "text-success-fg" : "text-fg-secondary",
                  )}
                >
                  <Icon aria-hidden className="size-3.5" />
                  {rule.label}
                  <span className="sr-only">
                    {ok ? "(terpenuhi)" : "(belum)"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <PasswordInput
          label="Ulangi kata sandi"
          name="confirm-password"
          autoComplete="new-password"
          required
          maxLength={128}
          value={form.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          error={
            (touched || form.confirmPassword.length > 0) && !confirmOk
              ? "Kata sandi tidak sama."
              : undefined
          }
        />
        <label className="flex min-h-11 items-start gap-3 text-sm text-fg-secondary">
          <input
            type="checkbox"
            checked={form.agreed}
            onChange={(e) => update("agreed", e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-primary-600"
          />
          Saya akan memakai data hanya untuk keperluan dinas dan tidak
          menyebarkan hasil audit tanpa persetujuan instansi.
        </label>
        <Button
          type="submit"
          loading={submitting}
          className="w-full rounded-full"
        >
          Kirim permohonan
        </Button>
      </form>
      <p className="mt-8 border-t border-border pt-6 text-sm text-fg-secondary">
        Sudah punya akun?{" "}
        <Link
          to="/masuk"
          className="font-medium text-primary-600 underline-offset-2 hover:underline"
        >
          Masuk
        </Link>
      </p>
    </AuthLayout>
  );
}
