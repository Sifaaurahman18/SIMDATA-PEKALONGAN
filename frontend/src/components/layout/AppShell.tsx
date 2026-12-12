import type { LucideIcon } from "lucide-react";
import { Menu, X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
}

interface AppShellProps {
  title: string;
  navItems: NavItem[];
  topBarRight?: ReactNode;
  children: ReactNode;
}

function Brand({
  compact,
  bordered = true,
}: {
  compact?: boolean;
  bordered?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-14 min-w-0 items-center gap-3 px-4",
        bordered && "border-b border-border",
      )}
    >
      {compact && (
        <img
          src="/favicon.png"
          alt="Logo SIMDATA"
          className="size-9 shrink-0 lg:hidden"
        />
      )}
      <span
        className={cn(
          "inline-flex h-12 w-[168px] items-center justify-center",
          compact && "hidden lg:inline-flex",
        )}
      >
        <img
          src="/simdata-pekalongan-logo.png"
          alt="SIMDATA Kabupaten Pekalongan"
          className="h-full w-full object-contain"
        />
      </span>
    </div>
  );
}

/** Rute internal ("/...") memakai Link SPA; anchor "#..." tetap <a> biasa. */
function NavAnchor({
  href,
  children,
  ...props
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-current"?: "page";
}) {
  return href.startsWith("/") ? (
    <Link to={href} {...props}>
      {children}
    </Link>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

function NavList({
  items,
  compact,
  onNavigate,
}: {
  items: NavItem[];
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <ul className="flex flex-col gap-1 p-3">
      {items.map(({ label, href, icon: Icon, active }) => (
        <li key={href} className="group relative">
          <NavAnchor
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-full px-3 text-sm font-medium",
              active
                ? "bg-primary-600 text-white"
                : "text-fg-secondary hover:bg-primary-50 hover:text-fg",
              compact && "md:justify-center md:px-0 lg:justify-start lg:px-3",
            )}
          >
            <Icon aria-hidden className="size-5 shrink-0" />
            <span className={cn(compact && "md:sr-only lg:not-sr-only")}>
              {label}
            </span>
          </NavAnchor>
          {compact && (
            <span
              role="tooltip"
              className="pointer-events-none absolute top-1/2 left-full z-50 ml-2 hidden -translate-y-1/2 rounded-sm bg-ink-900 px-2 py-1 text-xs whitespace-nowrap text-white group-hover:md:block group-focus-within:md:block lg:!hidden"
            >
              {label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Kerangka aplikasi.
 * - ≥1024px: sidebar tetap 248px berlabel.
 * - 768–1023px: sidebar ikon 72px dengan tooltip.
 * - <768px: sidebar menjadi drawer dari tombol menu.
 */
export function AppShell({
  title,
  navItems,
  topBarRight,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      menuButton?.focus();
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-bg">
      <a
        href="#konten"
        className="sr-only z-50 rounded-md bg-surface px-4 py-2 text-sm text-primary-600 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Lewati ke konten
      </a>

      {/* Sidebar tetap: tablet (ikon) dan laptop (berlabel) */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-border bg-surface md:flex lg:w-[248px]"
      >
        <Brand compact />
        <NavList items={navItems} compact />
      </nav>

      {/* Drawer: HP */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-ink-900/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi utama"
            className="absolute inset-y-0 left-0 flex w-[248px] max-w-[85vw] flex-col bg-surface"
          >
            <div className="flex items-center justify-between border-b border-border pr-2">
              <Brand bordered={false} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex size-11 items-center justify-center rounded-md text-fg-secondary hover:bg-primary-50"
                aria-label="Tutup menu"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <NavList items={navItems} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="md:pl-[72px] lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-surface px-2 md:px-6">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex size-11 items-center justify-center rounded-md text-fg hover:bg-bg md:hidden"
            aria-label="Buka menu"
            aria-expanded={drawerOpen}
          >
            <Menu aria-hidden className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-base text-fg">{title}</h1>
          {topBarRight}
        </header>
        <main
          id="konten"
          className="mx-auto w-full max-w-content px-4 py-6 md:px-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
