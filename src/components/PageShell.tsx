"use client";

import { motion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { brand } from "@/lib/brand";

type PageShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  wide?: boolean;
};

export default function PageShell({
  title,
  subtitle,
  children,
  wide = false,
}: PageShellProps) {
  return (
    <div className="page-scroll relative min-h-dvh overflow-y-auto bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(45,106,79,0.35),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(212,163,115,0.18),_transparent_45%)]"
      />
      <SiteHeader variant="solid" />

      <main
        className={`relative z-10 mx-auto w-full px-4 pb-16 pt-6 sm:px-6 md:px-8 md:pb-24 md:pt-10 xl:px-12 ${
          wide ? "max-w-[1600px]" : "max-w-6xl"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 max-w-3xl md:mb-12"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-white/45">
            {brand.name}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight md:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
            {subtitle}
          </p>
        </motion.div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
