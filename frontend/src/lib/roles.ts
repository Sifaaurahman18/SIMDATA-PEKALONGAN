import type { LucideIcon } from "lucide-react";
import { ClipboardCheck, Database, LayoutDashboard, Users } from "lucide-react";

export type Role = "admin" | "pengelola" | "viewer";

export interface RoleInfo {
  label: string;
  /** Satu kalimat: apa peran ini. */
  summary: string;
  can: string[];
  cannot: string[];
}

export const roleInfo: Record<Role, RoleInfo> = {
  admin: {
    label: "Admin",
    summary: "Mengelola sistem dan seluruh data audit.",
    can: [
      "Menyetujui permohonan akun dan menentukan perannya",
      "Menjalankan sinkronisasi portal dan audit",
      "Melihat semua dataset dan temuan dari semua OPD",
    ],
    cannot: [],
  },
  pengelola: {
    label: "Pengelola Data OPD",
    summary: "Memantau dan memperbaiki dataset milik OPD sendiri.",
    can: [
      "Melihat skor, status kemutakhiran, dan temuan dataset OPD Anda",
      "Mengikuti daftar perbaikan untuk dataset OPD Anda",
    ],
    cannot: [
      "Melihat rincian dataset OPD lain",
      "Menyetujui akun atau menjalankan audit",
    ],
  },
  viewer: {
    label: "Viewer",
    summary: "Melihat ringkasan kualitas data secara umum.",
    can: ["Melihat ringkasan dan daftar dataset"],
    cannot: [
      "Melihat temuan audit rinci",
      "Menyetujui akun atau menjalankan audit",
    ],
  },
};

export interface AppRoute {
  path: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

/** Satu-satunya sumber menu aplikasi. Penjaga rute dan sidebar memakai daftar ini. */
export const appRoutes: AppRoute[] = [
  {
    path: "/app",
    label: "Beranda",
    icon: LayoutDashboard,
    roles: ["admin", "pengelola", "viewer"],
  },
  {
    path: "/app/dataset",
    label: "Dataset",
    icon: Database,
    roles: ["admin", "pengelola", "viewer"],
  },
  {
    path: "/app/temuan",
    label: "Temuan & perbaikan",
    icon: ClipboardCheck,
    roles: ["admin", "pengelola"],
  },
  { path: "/app/pengguna", label: "Pengguna", icon: Users, roles: ["admin"] },
];

export const routesFor = (role: Role) =>
  appRoutes.filter((route) => route.roles.includes(role));
