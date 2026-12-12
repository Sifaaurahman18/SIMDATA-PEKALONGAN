import { LogOut } from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import type { CurrentUser } from "../auth/RequireAuth";
import { Button } from "../ui/Button";
import { AppShell, type NavItem } from "./AppShell";
import { api } from "../../lib/api";
import { roleInfo, routesFor } from "../../lib/roles";

/** Kerangka aplikasi: menu mengikuti peran, halaman dirender lewat <Outlet />. */
export default function AppLayout({ user }: { user: CurrentUser }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const routes = routesFor(user.role);
  const current = routes.find((route) => route.path === pathname);

  const navItems: NavItem[] = routes.map((route) => ({
    label: route.label,
    href: route.path,
    icon: route.icon,
    active: route.path === pathname,
  }));

  async function logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      navigate("/masuk", { replace: true });
    }
  }

  return (
    <AppShell
      title={current?.label ?? "Aplikasi"}
      navItems={navItems}
      topBarRight={
        <div className="flex items-center gap-3">
          <span className="hidden text-right text-sm leading-tight sm:block">
            <span className="block text-fg">{user.full_name}</span>
            <span className="block text-xs text-fg-secondary">
              {roleInfo[user.role].label} · {user.unit}
            </span>
          </span>
          <Button
            variant="secondary"
            icon={<LogOut aria-hidden className="size-4" />}
            onClick={logout}
          >
            Keluar
          </Button>
        </div>
      }
    >
      <Outlet context={user} />
    </AppShell>
  );
}
