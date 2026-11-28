import Link from "next/link";
import Logo from "@/components/Logo";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/book", label: "Book" },
  { href: "/news", label: "News" },
  { href: "/favorites", label: "Favorites" },
  { href: "/contact", label: "Contact" },
];

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-ink/80">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between md:px-8 xl:px-12">
        <div>
          <Logo size="lg" />
          <p className="mt-2 max-w-sm text-sm text-white/55">
            Curated journeys across Rwanda, Uganda, and Tanzania — permits, guides,
            and lodges handled with clarity.
          </p>
          <Link
            href="/book"
            className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0b1a12] transition hover:bg-[#e8f0e9]"
          >
            Book a trip
          </Link>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/5 px-5 py-4 text-center text-xs text-white/35 md:px-10">
        © {new Date().getFullYear()} AroundMe · East Africa travel desk
      </div>
    </footer>
  );
}
