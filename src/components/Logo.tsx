"use client";

import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { useBrandAssets } from "@/components/BrandAssetsProvider";
import { DEFAULT_LOGO_ON_DARK } from "@/lib/brand-assets";

type LogoProps = {
  /** Pass `null` for a non-clickable mark */
  href?: string | null;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  /** Compact header mark vs full stacked lockup */
  variant?: "mark" | "stacked";
  /** Use light-background logo variant when true */
  onLight?: boolean;
  className?: string;
};

/** Navbar uses icon mark only (Africa + crown + path). Text sits beside it. */
const sizes = {
  sm: { markW: 34, markH: 44, title: "text-[12px]", sub: "text-[8px]", gap: "gap-2" },
  md: { markW: 40, markH: 52, title: "text-[13px] md:text-[14px]", sub: "text-[8px] md:text-[9px]", gap: "gap-2.5" },
  lg: { markW: 48, markH: 62, title: "text-[16px]", sub: "text-[10px]", gap: "gap-3" },
} as const;

export default function Logo({
  href = "/",
  size = "md",
  showWordmark = true,
  variant = "mark",
  onLight = false,
  className = "",
}: LogoProps) {
  const assets = useBrandAssets();
  const markSrc = onLight
    ? assets.logoOnLight || DEFAULT_LOGO_ON_DARK
    : assets.logoOnDark || DEFAULT_LOGO_ON_DARK;
  const s = sizes[size];

  if (variant === "stacked") {
    const stacked = (
      <span className={`group inline-flex flex-col items-start ${className}`}>
        <Image
          src={markSrc}
          alt=""
          width={464}
          height={603}
          className="w-[72px] object-contain md:w-[88px]"
          style={{ height: "auto" }}
          priority={size === "lg"}
          unoptimized={markSrc.startsWith("/images/uploads/")}
        />
        <span className="mt-3 flex flex-col">
          <span className="font-[family-name:var(--font-logo)] text-[13px] font-semibold uppercase tracking-[0.28em] text-white">
            Peniel-Que
          </span>
          <span className="mt-0.5 font-[family-name:var(--font-logo)] text-2xl font-semibold uppercase tracking-[0.18em] text-white">
            Travels
          </span>
          <span className="mt-2 max-w-[16rem] font-[family-name:var(--font-logo)] text-[12px] italic leading-snug text-[#d4b483]">
            {brand.tagline}
          </span>
        </span>
      </span>
    );

    if (href === null) return stacked;
    return (
      <Link href={href} aria-label={`${brand.name} home`} className="inline-flex">
        {stacked}
      </Link>
    );
  }

  const content = (
    <span className={`group inline-flex items-center ${s.gap} ${className}`}>
      <Image
        src={markSrc}
        alt=""
        width={464}
        height={603}
        className="shrink-0 object-contain object-left transition-transform duration-300 group-hover:scale-[1.03]"
        style={{ width: s.markW, height: "auto" }}
        priority
        unoptimized={markSrc.startsWith("/images/uploads/")}
      />
      {showWordmark && (
        <span className="flex min-w-0 flex-col justify-center leading-none">
          <span
            className={`select-none font-[family-name:var(--font-logo)] font-semibold uppercase tracking-[0.16em] text-white ${s.title}`}
          >
            Peniel<span className="text-[#d4b483]">-Que</span>
          </span>
          <span
            className={`mt-1 select-none font-[family-name:var(--font-logo)] font-medium uppercase tracking-[0.32em] text-white/70 ${s.sub}`}
          >
            Travels
          </span>
        </span>
      )}
    </span>
  );

  if (href === null) {
    return (
      <span className="inline-flex shrink-0" aria-label={brand.name}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`${brand.name} home`}
      className="inline-flex shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#d4b483]/55"
    >
      {content}
    </Link>
  );
}
