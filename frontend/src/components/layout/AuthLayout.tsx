import { Clock, KeyRound, ShieldCheck, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "../brand/BrandMark";

const safeguards = [
  { icon: ShieldCheck, text: "Kata sandi disimpan dengan hash Argon2id" },
  { icon: KeyRound, text: "Sesi dalam cookie httpOnly, terlindung CSRF" },
  { icon: Clock, text: "Akun dikunci sementara setelah 5 kali gagal" },
  { icon: UserCheck, text: "Akun baru aktif setelah disetujui Admin" },
];

/** Tata letak halaman Masuk/Daftar: panel identitas di kiri (laptop), formulir di kanan. */
export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg p-3 md:p-4">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-content gap-4 md:min-h-[calc(100vh-2rem)] lg:grid-cols-[5fr_6fr]">
        <aside className="relative hidden overflow-hidden rounded-xl bg-ink-900 p-10 lg:flex lg:flex-col">
          <div
            aria-hidden
            className="absolute -top-32 -right-32 size-96 rounded-full bg-linear-to-br from-accent-300 via-accent-400 to-primary-500 opacity-80"
          />
          <BrandMark />
          <div className="relative mt-auto max-w-sm">
            <h2 className="font-display text-2xl leading-tight font-bold text-white">
              Data rinci hanya untuk{" "}
              <span className="text-primary-500">akun terverifikasi.</span>
            </h2>
            <ul className="mt-8 flex flex-col gap-4">
              {safeguards.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 text-sm text-primary-100"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-800 text-primary-500">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main className="flex flex-col rounded-xl bg-surface px-5 py-6 shadow-sm md:px-12">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <div className="mx-auto my-auto w-full max-w-md py-10">
            <h1 className="font-display text-xl font-bold text-fg md:text-2xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-fg-secondary">{description}</p>
            <div className="mt-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
