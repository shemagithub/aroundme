"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { formatUsd, type Country } from "@/data/destinations";
import Header from "@/components/Header";
import CountryWheel from "@/components/CountryWheel";
import TourCards from "@/components/TourCards";
import TourDetailCard from "@/components/TourDetailCard";
import { brand } from "@/lib/brand";
import { readFavorites, toggleFavoriteId } from "@/lib/favorites";

export default function ExploreExperience({
  countries,
}: {
  countries: Country[];
}) {
  const [countryIndex, setCountryIndex] = useState(0);
  const [tourIndex, setTourIndex] = useState(0);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [panelOpen, setPanelOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const wheelLock = useRef(false);

  const safeCountries = countries.length ? countries : [];
  const country = safeCountries[countryIndex] ?? safeCountries[0];
  const activeTour = country?.tours[tourIndex % Math.max(country?.tours.length || 1, 1)];

  useEffect(() => {
    setFavorites(new Set(readFavorites()));
  }, []);

  const goCountry = useCallback((index: number) => {
    setCountryIndex(index);
    setTourIndex(0);
  }, []);

  const nextCountry = useCallback(() => {
    setCountryIndex((i) => (i + 1) % safeCountries.length);
    setTourIndex(0);
  }, [safeCountries.length]);

  const prevCountry = useCallback(() => {
    setCountryIndex((i) => (i - 1 + safeCountries.length) % safeCountries.length);
    setTourIndex(0);
  }, [safeCountries.length]);

  const tourCount = country?.tours.length || 1;

  const nextTour = useCallback(() => {
    setTourIndex((i) => (i + 1) % tourCount);
  }, [tourCount]);

  const prevTour = useCallback(() => {
    setTourIndex((i) => (i - 1 + tourCount) % tourCount);
  }, [tourCount]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(new Set(toggleFavoriteId(id)));
  }, []);

  const openTour = useCallback((index: number) => {
    setTourIndex(index);
    setDetailOpen(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (detailOpen || panelOpen) {
        if (e.key === "Escape") {
          setPanelOpen(false);
          setDetailOpen(false);
        }
        return;
      }
      if (e.key === "ArrowDown") nextCountry();
      if (e.key === "ArrowUp") prevCountry();
      if (e.key === "ArrowRight") nextTour();
      if (e.key === "ArrowLeft") prevTour();
      if (e.key === "Enter") setDetailOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextCountry, prevCountry, nextTour, prevTour, detailOpen, panelOpen]);

  useEffect(() => {
    const handler = (e: WheelEvent) => {
      // Desktop-only country wheel; phones use native page scroll + pills/swipe
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      if (panelOpen || detailOpen || wheelLock.current) return;

      const target = e.target;
      if (target instanceof Element && target.closest("[data-tour-zone='true']")) {
        return;
      }

      if (Math.abs(e.deltaY) < 35) return;

      wheelLock.current = true;
      if (e.deltaY > 0) nextCountry();
      else prevCountry();
      window.setTimeout(() => {
        wheelLock.current = false;
      }, 650);
    };

    window.addEventListener("wheel", handler, { passive: true });
    return () => window.removeEventListener("wheel", handler);
  }, [nextCountry, prevCountry, panelOpen, detailOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (detailOpen || panelOpen) {
      root.style.overflow = "hidden";
    } else {
      root.style.overflow = "";
    }
    return () => {
      root.style.overflow = "";
    };
  }, [detailOpen, panelOpen]);

  if (!country || !activeTour) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-ink text-white">
        <p className="text-white/60">No destinations published yet.</p>
      </main>
    );
  }

  return (
    <main className="home-lock relative w-full cursor-default text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key={country.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 lg:absolute"
        >
          <Image
            src={country.heroImage}
            alt={`${country.name} landscape`}
            fill
            priority
            sizes="100vw"
            quality={92}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25" />
        </motion.div>
      </AnimatePresence>

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full blur-3xl"
        animate={{
          backgroundColor: country.accent,
          opacity: [0.18, 0.28, 0.18],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <Header onOpenTrips={() => setPanelOpen(true)} />

      <section className="relative z-10 flex min-h-dvh flex-col justify-between gap-8 px-5 pb-10 pt-24 md:px-10 md:pb-10 md:pt-28 lg:h-full lg:flex-row lg:items-end lg:gap-8 lg:overflow-hidden">
        <div
          className="flex max-w-xl flex-col gap-4 sm:gap-6 md:gap-8 lg:pb-6"
          data-country-zone="true"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d4b483] md:text-xs"
          >
            {brand.tagline}
          </motion.p>

          <CountryWheel
            countries={countries}
            activeIndex={countryIndex}
            onSelect={goCountry}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${country.id}-copy`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="space-y-5"
            >
              <p className="max-w-md text-sm leading-relaxed text-white/85 md:text-[15px]">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                  {country.tagline}
                </span>
                {country.description}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDetailOpen(true)}
                  className="btn-pill btn-pill-primary cursor-pointer gap-3"
                >
                  Explore tour
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/10 transition group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </button>
                <Link href="/explore" className="btn-pill btn-pill-ghost cursor-pointer">
                  Compare all
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="w-full max-w-2xl pb-6 lg:mt-0 lg:max-w-none lg:flex-1 lg:self-center lg:pb-0 lg:pl-8">
          <TourCards
            tours={country.tours}
            activeIndex={tourIndex}
            countryName={country.name}
            onPrev={prevTour}
            onNext={nextTour}
            onSelect={setTourIndex}
            onOpenTour={openTour}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </section>

      <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-3 text-xs font-medium tracking-[0.18em] text-white/80 lg:bottom-8 lg:right-10 lg:flex lg:text-sm">
        <span>{String(countryIndex + 1).padStart(2, "0")}</span>
        <span className="progress-line h-px w-14 md:w-20" />
        <span>{String(countries.length).padStart(2, "0")}</span>
      </div>

      <AnimatePresence>
        {detailOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-md sm:items-center sm:p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailOpen(false)}
          >
            <TourDetailCard
              tour={activeTour}
              countryName={country.name}
              favorited={favorites.has(activeTour.id)}
              onClose={() => setDetailOpen(false)}
              onToggleFavorite={() => toggleFavorite(activeTour.id)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto border-l border-white/15 bg-ink/90 p-6 shadow-2xl backdrop-blur-xl md:p-8"
          >
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                Your Trips
              </h2>
              <button
                type="button"
                aria-label="Close trips"
                onClick={() => setPanelOpen(false)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
                  Destinations
                </p>
                <div className="space-y-2">
                  {countries.map((c, i) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        goCountry(i);
                        setPanelOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-3 text-left transition ${
                        i === countryIndex
                          ? "bg-[var(--mist)] text-[var(--ink)]"
                          : "bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <span className="font-medium">{c.name}</span>
                      <span className="text-xs opacity-60">{c.tours.length} tours</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
                  Favorites ({favorites.size})
                </p>
                {favorites.size === 0 ? (
                  <p className="text-sm text-white/55">
                    Bookmark tours from the cards to build your itinerary.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {countries
                      .flatMap((c) => c.tours)
                      .filter((t) => favorites.has(t.id))
                      .map((t) => (
                        <li key={t.id}>
                          <Link
                            href={`/tours/${t.id}`}
                            onClick={() => setPanelOpen(false)}
                            className="block cursor-pointer rounded-2xl bg-white/5 px-4 py-3 text-sm transition hover:bg-white/10"
                          >
                            <p className="font-medium">{t.name}</p>
                            <p className="text-xs text-white/55">
                              {t.location} · from {formatUsd(t.priceFrom)}
                            </p>
                          </Link>
                        </li>
                      ))}
                  </ul>
                )}
              </div>

              <Link
                href="/explore"
                onClick={() => setPanelOpen(false)}
                className="inline-flex cursor-pointer text-sm font-semibold text-glow"
              >
                Open full catalog →
              </Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </main>
  );
}
