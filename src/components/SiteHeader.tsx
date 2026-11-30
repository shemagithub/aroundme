"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bookmark, Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import SearchModal from "@/components/SearchModal";
import Logo from "@/components/Logo";

const navItems = [
  { label: "Explore", href: "/explore" },
  { label: "Compass", href: "/compass" },
  { label: "News", href: "/news" },
  { label: "Favorites", href: "/favorites" },
  { label: "Contact", href: "/contact" },
] as const;

type SiteHeaderProps = {
  variant?: "overlay" | "solid";
  onOpenTrips?: () => void;
};

export default function SiteHeader({
  variant = "overlay",
  onOpenTrips,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const isSolid = variant === "solid";
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  const linkClass = (href: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return `text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
      active ? "text-white" : "text-white/55 hover:text-white"
    }`;
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`z-40 grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 sm:px-6 md:px-8 md:py-5 lg:grid-cols-[1fr_auto_1fr] xl:px-12 ${
          isSolid
            ? "sticky top-0 border-b border-white/10 bg-ink/85 backdrop-blur-xl"
            : "absolute inset-x-0 top-0"
        }`}
      >
        <div className="justify-self-start">
          <Logo size="md" />
        </div>

        <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2 md:gap-3">
          <button
            type="button"
            aria-label="Search tours"
            onClick={() => setSearchOpen(true)}
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/20 md:h-11 md:w-11"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {onOpenTrips ? (
            <button
              type="button"
              onClick={onOpenTrips}
              className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 transition hover:text-white xl:inline-flex"
            >
              Trips
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              href="/favorites"
              className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 transition hover:text-white xl:inline-flex"
            >
              Trips
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <Link href="/book" className="btn-pill btn-pill-accent hidden lg:inline-flex">
            Book now
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/20 lg:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <Logo size="sm" href={null} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="glass flex h-10 w-10 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 px-5 pt-4">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-full px-4 py-3 text-lg font-medium text-white/80 transition hover:bg-white/10"
              >
                Home
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-full px-4 py-3 text-lg font-medium transition hover:bg-white/10 ${
                    pathname === item.href ? "bg-white/10 text-white" : "text-white/80"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/favorites"
                onClick={() => setMenuOpen(false)}
                className="mt-2 inline-flex items-center gap-2 rounded-full px-4 py-3 text-base text-white/75"
              >
                <Bookmark className="h-4 w-4" />
                Saved trips
              </Link>
              <Link
                href="/book"
                onClick={() => setMenuOpen(false)}
                className="btn-pill btn-pill-accent mt-4 w-full py-3.5 text-base"
              >
                Book a trip
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
