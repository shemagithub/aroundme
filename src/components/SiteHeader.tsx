"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import SearchModal from "@/components/SearchModal";
import Logo from "@/components/Logo";

const navItems = [
  { label: "Explore", href: "/explore" },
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
    return `group relative text-sm font-medium transition-colors hover:text-white ${
      active ? "text-white" : "text-white/75"
    }`;
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`z-40 flex w-full items-center justify-between gap-3 px-4 py-4 sm:px-6 md:px-8 md:py-5 xl:px-12 ${
          isSolid
            ? "sticky top-0 border-b border-white/10 bg-ink/85 backdrop-blur-xl"
            : "absolute inset-x-0 top-0"
        }`}
      >
        <Logo size="md" />

        <nav className="hidden items-center gap-6 md:flex lg:gap-8">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              {item.label}
              <span
                className={`absolute -bottom-1 left-0 h-px bg-white transition-all duration-300 ${
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                    ? "w-full"
                    : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-2.5">
          <button
            type="button"
            aria-label="Search tours"
            onClick={() => setSearchOpen(true)}
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/30 md:h-11 md:w-11"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <Link
            href="/book"
            className="hidden items-center rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#0c4128] transition hover:bg-[#e8f0e9] sm:inline-flex"
          >
            Book now
          </Link>

          {onOpenTrips ? (
            <button
              type="button"
              onClick={onOpenTrips}
              className="glass hidden h-11 items-center gap-2 rounded-full px-3.5 transition hover:bg-white/30 md:flex md:px-4"
            >
              <Bookmark className="h-3.5 w-3.5 opacity-70" />
              <span className="text-sm font-medium">Trips</span>
            </button>
          ) : (
            <Link
              href="/favorites"
              className="glass hidden h-11 items-center gap-2 rounded-full px-3.5 transition hover:bg-white/30 md:flex md:px-4"
            >
              <Bookmark className="h-3.5 w-3.5 opacity-70" />
              <span className="text-sm font-medium">Trips</span>
            </Link>
          )}

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/30 md:hidden"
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
            className="fixed inset-0 z-50 bg-ink/95 backdrop-blur-xl md:hidden"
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
            <nav className="flex flex-col gap-2 px-5 pt-4">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl px-4 py-3 text-lg font-medium text-white/80 transition hover:bg-white/10"
              >
                Home
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-2xl px-4 py-3 text-lg font-medium transition hover:bg-white/10 ${
                    pathname === item.href ? "bg-white/10 text-white" : "text-white/80"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/book"
                onClick={() => setMenuOpen(false)}
                className="mt-4 rounded-2xl bg-white px-4 py-3.5 text-center text-base font-semibold text-[#0b1a12]"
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
