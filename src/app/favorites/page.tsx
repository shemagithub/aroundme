"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import TourGridCard from "@/components/TourGridCard";
import { getAllTours } from "@/data/destinations";
import { readFavorites, toggleFavoriteId } from "@/lib/favorites";

export default function FavoritesPage() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteIds(readFavorites());
    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setFavoriteIds(detail);
      else setFavoriteIds(readFavorites());
    };
    window.addEventListener("aroundme:favorites", onUpdate as EventListener);
    return () => {
      window.removeEventListener("aroundme:favorites", onUpdate as EventListener);
    };
  }, []);

  const savedTours = useMemo(() => {
    return getAllTours().filter((tour) => favoriteIds.includes(tour.id));
  }, [favoriteIds]);

  return (
    <PageShell
      title="Favorites"
      subtitle="Your shortlist for Rwanda, Uganda, and Tanzania. Save tours while browsing, then request to book when ready."
    >
      {savedTours.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[1.75rem] border border-dashed border-white/20 bg-white/5 px-6 py-16 text-center"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
            <Bookmark className="h-6 w-6 text-white/70" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            No favorites yet
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/60">
            Bookmark tours from the home experience or Explore catalog to build your itinerary.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#0b1a12] transition hover:bg-white/90"
            >
              Immersive browse
            </Link>
            <Link
              href="/explore"
              className="inline-flex rounded-2xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore catalog
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedTours.map((tour, index) => (
            <motion.div
              key={tour.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <TourGridCard
                tour={tour}
                favorited
                onToggleFavorite={(id) => setFavoriteIds(toggleFavoriteId(id))}
              />
            </motion.div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
