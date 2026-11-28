"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Star } from "lucide-react";
import { formatUsd, type TourWithCountry } from "@/data/destinations";

type TourGridCardProps = {
  tour: TourWithCountry;
  favorited?: boolean;
  onToggleFavorite?: (id: string) => void;
};

export default function TourGridCard({
  tour,
  favorited = false,
  onToggleFavorite,
}: TourGridCardProps) {
  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 transition hover:bg-white/[0.08]">
      <div className="relative h-52">
        <Image
          src={tour.image}
          alt={tour.name}
          fill
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
          {tour.tag}
        </span>
        {onToggleFavorite && (
          <button
            type="button"
            aria-label={favorited ? "Remove favorite" : "Save favorite"}
            onClick={() => onToggleFavorite(tour.id)}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0b1a12] transition hover:scale-105"
          >
            <Bookmark
              className={`h-4 w-4 ${favorited ? "fill-forest text-forest" : ""}`}
            />
          </button>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
          <p className="text-sm font-semibold">{formatUsd(tour.priceFrom)}</p>
          <p className="inline-flex items-center gap-1 text-xs text-white/80">
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            {tour.rating.toFixed(1)}
          </p>
        </div>
      </div>
      <div className="space-y-2 p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">
          {tour.countryName} · {tour.duration}
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-snug">
          {tour.name}
        </h3>
        <p className="line-clamp-2 text-sm text-white/60">{tour.summary}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/book?tour=${tour.id}`}
            className="text-sm font-semibold text-white transition hover:text-glow"
          >
            Book
          </Link>
          <Link
            href={`/tours/${tour.id}`}
            className="text-sm font-semibold text-glow transition hover:text-white"
          >
            Details →
          </Link>
        </div>
      </div>
    </article>
  );
}
