"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import PageShell from "@/components/PageShell";
import TourGridCard from "@/components/TourGridCard";
import type { Country, TourWithCountry } from "@/data/destinations";
import { testimonials } from "@/data/testimonials";
import { readFavorites, toggleFavoriteId } from "@/lib/favorites";

const difficulties = ["All", "Easy", "Moderate", "Challenging"] as const;

export default function ExplorePageClient({
  countries,
  tours: allTours,
}: {
  countries: Country[];
  tours: TourWithCountry[];
}) {
  const searchParams = useSearchParams();
  const countryParam = searchParams.get("country");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("All");
  const [difficulty, setDifficulty] = useState<(typeof difficulties)[number]>("All");
  const [sort, setSort] = useState<"featured" | "price" | "rating">("featured");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    setFavorites(new Set(readFavorites()));
  }, []);

  useEffect(() => {
    if (!countryParam) return;
    const match = countries.find(
      (c) => c.name.toLowerCase() === countryParam.toLowerCase(),
    );
    if (match) setCountry(match.name);
  }, [countryParam, countries]);

  const tours = useMemo(() => {
    let list = allTours;
    const q = query.trim().toLowerCase();
    if (country !== "All") list = list.filter((t) => t.countryName === country);
    if (difficulty !== "All") list = list.filter((t) => t.difficulty === difficulty);
    if (q) {
      list = list.filter((t) =>
        [t.name, t.location, t.tag, t.summary, t.countryName]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }
    if (sort === "price") list = [...list].sort((a, b) => a.priceFrom - b.priceFrom);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [allTours, query, country, difficulty, sort]);

  return (
    <PageShell
      wide
      title="Explore"
      subtitle="Compare guided tours across Rwanda, Uganda, and Tanzania — filter by pace, price, and place, then book with a clear itinerary."
    >
      <Link
        href="/compass"
        className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[1.25rem] border border-[#d4b483]/30 bg-[#d4b483]/10 px-4 py-3 transition hover:bg-[#d4b483]/15"
      >
        <span className="text-sm text-white/80">
          <span className="font-semibold text-[#d4b483]">Season Compass</span>
          {" — "}
          match wildlife, permits, and trek pace to the right month before you filter.
        </span>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#d4b483]">
          Open dial →
        </span>
      </Link>
      <div className="mb-8 grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 md:grid-cols-[1.4fr_repeat(3,minmax(0,0.7fr))] md:p-5">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tours, parks, beaches…"
            className="w-full rounded-2xl border border-white/15 bg-black/20 py-3 pl-10 pr-4 text-sm outline-none focus:border-white/40"
          />
        </label>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-2xl border border-white/15 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/40"
        >
          <option value="All">All countries</option>
          {countries.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) =>
            setDifficulty(e.target.value as (typeof difficulties)[number])
          }
          className="rounded-2xl border border-white/15 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/40"
        >
          {difficulties.map((d) => (
            <option key={d} value={d}>
              {d === "All" ? "All levels" : d}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-2xl border border-white/15 bg-black/20 px-4 py-3 text-sm outline-none focus:border-white/40"
        >
          <option value="featured">Featured</option>
          <option value="price">Price: low to high</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      <div className="mb-6 flex items-center justify-between gap-3 text-sm text-white/55">
        <p className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          {tours.length} tours ready to book
        </p>
        <div className="hidden gap-4 text-xs uppercase tracking-[0.16em] sm:flex">
          <span>Local guides</span>
          <span>Permit support</span>
          <span>USD pricing</span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {tours.map((tour, index) => (
          <motion.div
            key={tour.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.04, 0.35) }}
          >
            <TourGridCard
              tour={tour}
              favorited={favorites.has(tour.id)}
              onToggleFavorite={(id) => setFavorites(new Set(toggleFavoriteId(id)))}
            />
          </motion.div>
        ))}
      </div>

      {tours.length === 0 && (
        <p className="rounded-2xl border border-dashed border-white/20 px-6 py-12 text-center text-white/55">
          No tours match those filters. Try another country or clear search.
        </p>
      )}

      <section className="mt-16">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold">
          Trusted by travelers
        </h2>
        <p className="mt-2 max-w-xl text-sm text-white/60">
          Real itineraries, transparent pricing, and guides who know the parks.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.id}
              className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6"
            >
              <p className="text-sm leading-relaxed text-white/75">“{item.quote}”</p>
              <footer className="mt-5 text-sm">
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-white/45">
                  {item.from} · {item.tour}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
