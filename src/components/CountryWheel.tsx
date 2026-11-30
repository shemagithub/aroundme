"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Country } from "@/data/destinations";

type CountryWheelProps = {
  countries: Country[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

export default function CountryWheel({
  countries,
  activeIndex,
  onSelect,
}: CountryWheelProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);
  const prev = countries[(activeIndex - 1 + countries.length) % countries.length];
  const current = countries[activeIndex];
  const next = countries[(activeIndex + 1) % countries.length];

  useEffect(() => {
    const node = zoneRef.current;
    if (!node) return;

    let startX = 0;
    let startY = 0;

    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const onEnd = (e: TouchEvent) => {
      if (lockRef.current) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;

      // Vertical swipe on country title switches destinations
      if (Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.1) {
        lockRef.current = true;
        if (dy < 0) onSelect((activeIndex + 1) % countries.length);
        else onSelect((activeIndex - 1 + countries.length) % countries.length);
        window.setTimeout(() => {
          lockRef.current = false;
        }, 500);
      }
    };

    node.addEventListener("touchstart", onStart, { passive: true });
    node.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      node.removeEventListener("touchstart", onStart);
      node.removeEventListener("touchend", onEnd);
    };
  }, [activeIndex, countries.length, onSelect]);

  return (
    <div ref={zoneRef} className="relative flex items-center gap-4 md:gap-8">
      <div className="relative hidden h-44 w-px items-center lg:flex">
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/50 to-transparent" />
        <motion.div
          key={activeIndex}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/15 text-[11px] font-semibold backdrop-blur-md"
        >
          {String(activeIndex + 1)}
        </motion.div>
        {countries.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to ${countries[i].name}`}
            onClick={() => onSelect(i)}
            className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 cursor-pointer rounded-full transition-all"
            style={{
              top: `${12 + (i / Math.max(countries.length - 1, 1)) * 76}%`,
              background:
                i === activeIndex ? "white" : "rgba(255,255,255,0.35)",
              transform:
                i === activeIndex
                  ? "translateX(-50%) scale(1.4)"
                  : "translateX(-50%) scale(1)",
            }}
          />
        ))}
      </div>

      <div className="w-full min-w-0">
        <div className="mb-3 flex gap-2 lg:hidden">
          {countries.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(i)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                i === activeIndex
                  ? "bg-[var(--mist)] text-[var(--ink)] shadow-sm"
                  : "bg-white/15 text-white/80 active:bg-white/25"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="country-mask relative h-[150px] w-full overflow-hidden sm:h-[180px] md:h-[220px] lg:h-[250px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ y: 60, opacity: 0, filter: "blur(8px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -60, opacity: 0, filter: "blur(8px)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-center"
            >
              <button
                type="button"
                onClick={() =>
                  onSelect((activeIndex - 1 + countries.length) % countries.length)
                }
                className="mb-0.5 cursor-pointer text-left font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-white/25 transition active:text-white/55 sm:text-2xl md:text-4xl"
              >
                {prev.name}
              </button>

              <h1 className="truncate font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.95] tracking-tight text-white drop-shadow-sm sm:text-6xl md:text-7xl lg:text-8xl">
                {current.name}
              </h1>

              <button
                type="button"
                onClick={() => onSelect((activeIndex + 1) % countries.length)}
                className="mt-0.5 cursor-pointer text-left font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-white/25 transition active:text-white/55 sm:text-2xl md:text-4xl"
              >
                {next.name}
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-1 text-[11px] text-white/45 lg:hidden">
          Swipe the title up/down · or tap a country above
        </p>
      </div>
    </div>
  );
}
