"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { formatUsd, type TourSpot } from "@/data/destinations";

type TourCardsProps = {
  tours: TourSpot[];
  activeIndex: number;
  countryName: string;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  onOpenTour: (index: number) => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
};

export default function TourCards({
  tours,
  activeIndex,
  countryName,
  onPrev,
  onNext,
  onSelect,
  onOpenTour,
  favorites,
  onToggleFavorite,
}: TourCardsProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);

  const visible = [
    tours[activeIndex % tours.length],
    tours[(activeIndex + 1) % tours.length],
    tours[(activeIndex + 2) % tours.length],
  ];

  useEffect(() => {
    const node = zoneRef.current;
    if (!node) return;

    const onWheel = (e: WheelEvent) => {
      if (window.matchMedia("(max-width: 1023px)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      if (lockRef.current) return;
      if (Math.abs(e.deltaY) < 20 && Math.abs(e.deltaX) < 20) return;

      lockRef.current = true;
      const forward =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX > 0 : e.deltaY > 0;
      if (forward) onNext();
      else onPrev();
      window.setTimeout(() => {
        lockRef.current = false;
      }, 420);
    };

    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [onNext, onPrev]);

  // Keep mobile snap track aligned when activeIndex changes from arrows/dots
  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const card = track.children[activeIndex] as HTMLElement | undefined;
    if (!card) return;
    track.scrollTo({
      left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [activeIndex, countryName]);

  const onMobileScroll = () => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let best = Number.POSITIVE_INFINITY;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const mid = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < best) {
        best = dist;
        closest = i;
      }
    });
    if (closest !== activeIndex) onSelect(closest);
  };

  return (
    <div
      ref={zoneRef}
      className="relative flex w-full flex-col justify-end md:justify-center"
      data-tour-zone="true"
    >
      <div className="mb-3 flex items-center justify-between px-1 md:mb-5">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${countryName}-${tours[activeIndex]?.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="truncate text-sm font-medium tracking-wide text-white/90 md:text-base"
          >
            {tours[activeIndex]?.name}
          </motion.p>
        </AnimatePresence>
        <div className="flex shrink-0 items-center gap-1.5 pl-3">
          {tours.map((tour, i) => (
            <button
              key={tour.id}
              type="button"
              aria-label={`Show ${tour.name}`}
              onClick={() => onSelect(i)}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                i === activeIndex
                  ? "w-5 bg-white"
                  : "w-1.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Mobile: native horizontal snap scroll */}
      <div
        ref={mobileTrackRef}
        onScroll={onMobileScroll}
        className="tour-snap -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 lg:hidden"
      >
        {tours.map((tour, i) => (
          <article
            key={tour.id}
            role="button"
            tabIndex={0}
            aria-label={`Open details for ${tour.name}`}
            onClick={() => onOpenTour(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenTour(i);
              }
            }}
            className="tour-snap-item relative h-[320px] w-[78vw] max-w-[280px] shrink-0 cursor-pointer overflow-hidden rounded-[1.35rem] shadow-2xl shadow-black/30"
          >
            <Image
              src={tour.image}
              alt={tour.name}
              fill
              sizes="78vw"
              className="object-cover"
              priority={i === activeIndex}
              quality={90}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <button
              type="button"
              aria-label={
                favorites.has(tour.id) ? "Remove bookmark" : "Bookmark tour"
              }
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(tour.id);
              }}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#0b1a12]"
            >
              <Bookmark
                className={`h-4 w-4 ${
                  favorites.has(tour.id) ? "fill-forest text-forest" : ""
                }`}
              />
            </button>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="mb-2 inline-block rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
                {tour.tag}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-tight">
                {tour.name}
              </h3>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-white/85">
                <span>from {formatUsd(tour.priceFrom)}</span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                  {tour.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-white/70">
                Tap for details →
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop: stacked peek carousel */}
      <div className="relative hidden items-end gap-3 md:gap-4 lg:flex">
        {visible.map((tour, i) => {
          const isPrimary = i === 0;
          const realIndex = (activeIndex + i) % tours.length;

          return (
            <motion.article
              key={`${tour.id}-${activeIndex}-${i}`}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{
                opacity: i === 2 ? 0.7 : 1,
                x: 0,
                scale: isPrimary ? 1 : 0.97,
              }}
              whileHover={{ y: -6, scale: isPrimary ? 1.02 : 1 }}
              transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onOpenTour(realIndex)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenTour(realIndex);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open details for ${tour.name}`}
              className={`group relative cursor-pointer overflow-hidden rounded-[1.35rem] text-left shadow-2xl shadow-black/30 outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                isPrimary
                  ? "h-[400px] w-[280px]"
                  : i === 1
                    ? "h-[360px] w-[220px]"
                    : "h-[300px] w-[170px]"
              }`}
            >
              <Image
                src={tour.image}
                alt={tour.name}
                fill
                sizes="280px"
                className="object-cover transition duration-500 group-hover:scale-105"
                priority={isPrimary}
                quality={90}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <button
                type="button"
                aria-label={
                  favorites.has(tour.id) ? "Remove bookmark" : "Bookmark tour"
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(tour.id);
                }}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#0b1a12] shadow-md transition hover:scale-105"
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    favorites.has(tour.id) ? "fill-forest text-forest" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="mb-2 inline-block rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
                  {tour.tag}
                </span>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold leading-tight md:text-xl">
                  {tour.name}
                </h3>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-white/80">
                  <span>from {formatUsd(tour.priceFrom)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                    {tour.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-3 md:mt-6">
        <button
          type="button"
          aria-label="Previous tour"
          onClick={onPrev}
          className="glass flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/30 md:h-12 md:w-12"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next tour"
          onClick={onNext}
          className="glass flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/30 md:h-12 md:w-12"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <p className="ml-1 text-xs text-white/50 lg:hidden">
          Swipe cards · tap for details
        </p>
        <p className="ml-1 hidden text-xs text-white/45 lg:block">
          Scroll over cards to browse · click for details
        </p>
      </div>
    </div>
  );
}
