/** Kebijakan kata sandi. Backend memeriksa ulang aturan yang sama; ini hanya umpan balik cepat. */
export const PASSWORD_MIN_LENGTH = 12;

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export const passwordRules: PasswordRule[] = [
  {
    id: "length",
    label: `Minimal ${PASSWORD_MIN_LENGTH} karakter`,
    test: (v) => v.length >= PASSWORD_MIN_LENGTH,
  },
  { id: "lower", label: "Huruf kecil", test: (v) => /[a-z]/.test(v) },
  { id: "upper", label: "Huruf besar", test: (v) => /[A-Z]/.test(v) },
  { id: "digit", label: "Angka", test: (v) => /\d/.test(v) },
  {
    id: "symbol",
    label: "Simbol (mis. ! @ # ?)",
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

export function isPasswordValid(value: string): boolean {
  return passwordRules.every((rule) => rule.test(value));
}
