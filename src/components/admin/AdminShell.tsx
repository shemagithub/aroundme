"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarCheck2,
  ExternalLink,
  Globe2,
  ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Moon,
  Newspaper,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useAdminTheme } from "@/components/admin/AdminThemeProvider";
import { useBrandAssets } from "@/components/BrandAssetsProvider";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck2 },
  { href: "/admin/mailbox", label: "Mailbox", icon: Inbox },
  { href: "/admin/tours", label: "Tours", icon: MapPinned },
  { href: "/admin/countries", label: "Countries", icon: Globe2 },
  { href: "/admin/news", label: "News", icon: Newspaper },
  { href: "/admin/media", label: "Images", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavLinks({
  pathname,
  onNavigate,
  mailboxUnread = 0,
}: {
  pathname: string;
  onNavigate?: () => void;
  mailboxUnread?: number;
}) {
  return (
    <nav className="space-y-1.5">
      {nav.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        const showBadge = item.href === "/admin/mailbox" && mailboxUnread > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-[#d4b483] text-[var(--admin-ink)] shadow-sm"
                : "text-white/65 hover:bg-[var(--admin-card)]/8 hover:text-white"
            }`}
          >
            <Icon size={17} />
            <span className="flex-1">{item.label}</span>
            {showBadge ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-[#0b1a12] text-[#d4b483]" : "bg-[#d4b483] text-[var(--admin-ink)]"
                }`}
              >
                {mailboxUnread}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useAdminTheme();
  const { logoOnDark } = useBrandAssets();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mailboxUnread, setMailboxUnread] = useState(0);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/mailbox")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.counts) return;
        setMailboxUnread(Number(data.counts.unread) || 0);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const pageLabel =
    nav.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))
      ?.label || "Admin";

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return nav.filter((n) => n.label.toLowerCase().includes(q));
  }, [query]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  const name = email.split("@")[0] || "Admin";

  return (
    <div className="flex min-h-dvh bg-[var(--admin-bg)] text-[var(--admin-ink)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col bg-[var(--admin-sidebar)] px-4 py-5 text-white lg:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <Image
            src={logoOnDark}
            alt=""
            width={464}
            height={603}
            className="w-9 rounded-lg"
            style={{ height: "auto" }}
            unoptimized={logoOnDark.startsWith("/images/uploads/")}
          />
          <div>
            <p className="font-[family-name:var(--font-logo)] text-xl leading-none text-[#f3efe6]">
              Peniel-Que
            </p>
            <p className="mt-1 text-[11px] text-white/40">Travels Admin</p>
          </div>
        </div>

        <NavLinks pathname={pathname} mailboxUnread={mailboxUnread} />

        <div className="mt-auto space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#14261c] to-[#1f4d38] p-4">
            <p className="text-sm font-semibold text-[#f3efe6]">Site live</p>
            <p className="mt-1 text-xs leading-relaxed text-white/55">
              Manage tours, news, and images. Changes sync to MySQL instantly.
            </p>
            <Link
              href="/"
              target="_blank"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d4b483] px-3 py-2 text-xs font-semibold text-[var(--admin-ink)] transition hover:bg-[#e0c79a]"
            >
              View website <ExternalLink size={12} />
            </Link>
          </div>

          <div className="border-t border-white/10 px-1 pt-4">
            <p className="truncate text-xs text-white/40">{email}</p>
            <button
              type="button"
              onClick={logout}
              className="mt-2 flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,18rem)] flex-col bg-[#0b1a12] p-4 text-white shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Image
                  src={logoOnDark}
                  alt=""
                  width={464}
                  height={603}
                  className="w-8"
                  style={{ height: "auto" }}
                  unoptimized={logoOnDark.startsWith("/images/uploads/")}
                />
                <span className="font-[family-name:var(--font-logo)] text-lg">Peniel-Que</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-white/15 p-2"
              >
                <X size={16} />
              </button>
            </div>
            <NavLinks
              pathname={pathname}
              onNavigate={() => setMenuOpen(false)}
              mailboxUnread={mailboxUnread}
            />
            <button
              type="button"
              onClick={logout}
              className="mt-auto flex items-center gap-2 border-t border-white/10 pt-4 text-sm text-white/60"
            >
              <LogOut size={14} /> Sign out
            </button>
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top header */}
        <header className="sticky top-0 z-30 border-b border-[var(--admin-border)] bg-[color-mix(in_oklab,var(--admin-bg)_92%,transparent)] backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] p-2 text-[var(--admin-ink)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <div className="relative hidden min-w-0 flex-1 md:block lg:max-w-md xl:max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search admin pages…"
                className="w-full rounded-full border border-transparent bg-[#0b1a12] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/35 focus:ring-2 focus:ring-[#d4b483]/40"
              />
              {filteredNav.length > 0 ? (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-card)] shadow-xl">
                  {filteredNav.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setQuery("")}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--admin-ink)] hover:bg-[var(--admin-soft)]"
                    >
                      <item.icon size={14} className="text-[#d4b483]" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <div className="hidden rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 py-2 text-xs font-medium text-[var(--admin-muted)] sm:block">
                {pageLabel}
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] p-2.5 text-[var(--admin-muted)] transition hover:text-[var(--admin-ink)]"
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                title={theme === "dark" ? "Light mode" : "Dark mode"}
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <Link
                href="/admin/mailbox"
                className="relative rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] p-2.5 text-[var(--admin-muted)]"
                aria-label="Mailbox notifications"
              >
                <Bell size={16} />
                {mailboxUnread > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0b1a12] px-1 text-[9px] font-bold text-[#d4b483]">
                    {mailboxUnread}
                  </span>
                ) : null}
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] py-1.5 pl-1.5 pr-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b1a12] text-xs font-semibold uppercase text-[#d4b483]">
                  {name.slice(0, 2)}
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-semibold capitalize text-[var(--admin-ink)]">{name}</p>
                  <p className="text-[10px] text-[var(--admin-faint)]">Admin</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">{children}</main>
      </div>
    </div>
  );
}
