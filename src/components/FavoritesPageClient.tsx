"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bookmark } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import TourGridCard from "@/components/TourGridCard";
import type { TourWithCountry } from "@/data/destinations";
import { FAVORITES_EVENT, readFavorites, toggleFavoriteId } from "@/lib/favorites";

export default function FavoritesPageClient({ tours }: { tours: TourWithCountry[] }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteIds(readFavorites());
    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setFavoriteIds(detail);
      else setFavoriteIds(readFavorites());
    };
    window.addEventListener(FAVORITES_EVENT, onUpdate as EventListener);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, onUpdate as EventListener);
    };
  }, []);

  const savedTours = useMemo(() => {
    return tours.filter((tour) => favoriteIds.includes(tour.id));
  }, [favoriteIds, tours]);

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
          <Link href="/explore" className="btn-pill btn-pill-primary mt-6">
            Browse Explore
          </Link>
        </motion.div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {savedTours.map((tour, index) => (
            <motion.div
              key={tour.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.04, 0.3) }}
            >
              <TourGridCard
                tour={tour}
                favorited
                onToggleFavorite={(id) => {
                  const next = toggleFavoriteId(id);
                  setFavoriteIds(next);
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </PageShell>
  );
}
