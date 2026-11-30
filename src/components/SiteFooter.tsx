"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import SocialLinks from "@/components/SocialLinks";
import { brand } from "@/lib/brand";
import { defaultSocialSettings, getSocialLinks, type SocialLink } from "@/lib/social";

type CountryLink = { id: string; name: string };

export default function SiteFooter() {
  const [email, setEmail] = useState<string>(brand.email);
  const [desks, setDesks] = useState<string>(brand.desks);
  const [phone, setPhone] = useState<string>(brand.phone);
  const [siteName, setSiteName] = useState<string>(brand.name);
  const [tagline, setTagline] = useState<string>(brand.tagline);
  const [countries, setCountries] = useState<CountryLink[]>([
    { id: "rwanda", name: "Rwanda" },
    { id: "uganda", name: "Uganda" },
    { id: "tanzania", name: "Tanzania" },
  ]);
  const [social, setSocial] = useState<SocialLink[]>(() =>
    getSocialLinks(defaultSocialSettings),
  );

  useEffect(() => {
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.settings) {
          const s = data.settings as Record<string, string>;
          if (s.email) setEmail(s.email);
          if (s.desks) setDesks(s.desks);
          if (s.phone) setPhone(s.phone);
          if (s.siteName) setSiteName(s.siteName);
          if (s.tagline) setTagline(s.tagline);
          setSocial(getSocialLinks(s));
        }
        if (Array.isArray(data.countries) && data.countries.length) {
          setCountries(
            data.countries.map((c: { id: string; name: string }) => ({
              id: c.id,
              name: c.name,
            })),
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const discover = [
    { href: "/explore", label: "All tours" },
    ...countries.map((c) => ({
      href: `/explore?country=${encodeURIComponent(c.name)}`,
      label: c.name,
    })),
    { href: "/compass", label: "Season Compass" },
    { href: "/news", label: "Travel news" },
  ];

  const plan = [
    { href: "/book", label: "Book a trip" },
    { href: "/compass", label: "When to go" },
    { href: "/favorites", label: "Favorites" },
    { href: "/contact", label: "Contact desk" },
    { href: "/explore", label: "Compare tours" },
  ];

  const connect = [
    { href: `mailto:${email}`, label: email, external: true },
    { href: `tel:${phone.replace(/\s+/g, "")}`, label: phone, external: true },
    { href: "/contact", label: "Ask a designer" },
    { href: "/book", label: "Request a quote" },
  ];

  return (
    <footer className="site-footer relative z-10 isolate overflow-hidden text-white">
      {/* Scenic landscape plane */}
      <div className="absolute inset-0">
        <Image
          src="/images/rwanda/hero.jpg"
          alt=""
          fill
          className="object-cover object-[center_35%]"
          sizes="100vw"
          priority={false}
        />
        {/* Misty top → forest ink bottom, matching brand greens */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#14261c]/25 via-[#0b1a12]/55 to-[#0b1a12]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a12] via-[#0b1a12]/75 to-transparent" />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,_rgba(31,77,56,0.45),_transparent_70%)]"
        />
      </div>

      {/* Tall breathing room like the reference skyline */}
      <div className="relative mx-auto flex min-h-[18rem] max-w-[1600px] flex-col justify-end px-4 pb-2 pt-24 sm:min-h-[22rem] sm:px-6 md:min-h-[26rem] md:px-8 xl:px-12">
        <div className="mb-10 max-w-xl md:mb-14">
          {/* Same mark + wordmark lockup as the navbar */}
          <Logo size="lg" variant="mark" showWordmark />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70 md:text-[15px]">
            <span className="block font-[family-name:var(--font-logo)] text-[13px] italic text-[#d4b483]">
              {tagline}
            </span>
            <span className="mt-2 block">
              Guided journeys across East Africa — permits, lodges, and local guides with
              clear USD pricing.
            </span>
          </p>
          <SocialLinks links={social} variant="dark" className="mt-5" />
        </div>

        {/* Three columns with vertical dividers */}
        <div className="grid gap-8 border-t border-white/15 pt-8 sm:gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/20 md:pt-10">
          <FooterColumn title="Discover" links={discover} />
          <FooterColumn title="Plan" links={plan} className="md:px-8 lg:px-10" />
          <FooterColumn title="Connect" links={connect} className="md:pl-8 lg:pl-10">
            <p className="mt-4 text-xs leading-relaxed text-white/45">{desks}</p>
            <Link href="/book" className="btn-pill btn-pill-accent mt-5 text-xs">
              Book a trip
            </Link>
          </FooterColumn>
        </div>

        {/* Copyright bar */}
        <div className="mt-10 border-t border-white/10 py-5 md:mt-12">
          <p className="text-xs text-white/45 md:text-[13px]">
            © {new Date().getFullYear()} {siteName}
            <span className="mx-2 text-white/25">·</span>
            <span className="text-white/55">{tagline}</span>
          </p>
          <p className="mt-1 text-[11px] text-white/35">
            Elevated travels across Rwanda, Uganda, Tanzania, and beyond.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
  className = "",
  children,
}: {
  title: string;
  links: Array<{ href: string; label: string; external?: boolean }>;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d4b483]">
        {title}
      </h3>
      <ul className="mt-4 columns-1 gap-x-8 space-y-2.5 text-sm text-white/80 sm:columns-2 md:columns-1 lg:columns-2">
        {links.map((link) => (
          <li key={`${title}-${link.href}-${link.label}`} className="break-inside-avoid">
            {link.external ? (
              <a
                href={link.href}
                className="transition hover:text-[#d4b483]"
              >
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="transition hover:text-[#d4b483]">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
