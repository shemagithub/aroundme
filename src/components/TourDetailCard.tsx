"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  Calendar,
  Clock3,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  X,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { formatUsd, type TourSpot } from "@/data/destinations";

type TourDetailCardProps = {
  tour: TourSpot;
  countryName: string;
  favorited: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
};

export default function TourDetailCard({
  tour,
  countryName,
  favorited,
  onClose,
  onToggleFavorite,
}: TourDetailCardProps) {
  const facts = [
    { icon: Clock3, label: "Duration", value: tour.duration },
    { icon: Calendar, label: "Best season", value: tour.bestSeason },
    { icon: Users, label: "Group size", value: tour.groupSize },
    { icon: ShieldCheck, label: "Difficulty", value: tour.difficulty },
  ];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-detail-title"
      initial={{ y: 48, opacity: 0, scale: 0.98 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 36, opacity: 0, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      onClick={(e) => e.stopPropagation()}
      className="relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[1.75rem] bg-[#0d1f16] text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:max-w-2xl sm:rounded-[1.75rem]"
    >
      {/* Hero */}
      <div className="relative h-52 shrink-0 sm:h-64 md:h-72">
        <Image
          src={tour.image}
          alt={tour.name}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 672px) 100vw, 672px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1f16] via-[#0d1f16]/55 to-black/10" />

        <button
          type="button"
          aria-label="Close tour details"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-7 sm:pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {countryName} · {tour.tag}
          </p>
          <h2
            id="tour-detail-title"
            className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          >
            {tour.name}
          </h2>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#52b788]" />
            {tour.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            {tour.rating.toFixed(1)} · {tour.reviews} reviews
          </span>
          <span className="ml-auto rounded-full bg-[#52b788]/15 px-3 py-1 text-sm font-bold text-[#9ae6bf]">
            from {formatUsd(tour.priceFrom)}
          </span>
        </div>

        <p className="text-[15px] leading-relaxed text-white/78">{tour.summary}</p>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {facts.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-3 transition hover:bg-white/[0.07]"
            >
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                <item.icon className="h-3.5 w-3.5 text-[#52b788]" />
                {item.label}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
            Highlights
          </p>
          <ul className="flex flex-wrap gap-2">
            {tour.highlights.map((h) => (
              <li
                key={h}
                className="rounded-full border border-[#52b788]/25 bg-[#52b788]/10 px-3 py-1.5 text-xs font-medium text-[#c6f0d8]"
              >
                {h}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Sticky actions */}
      <div className="shrink-0 border-t border-white/10 bg-[#0d1f16]/95 px-5 py-4 backdrop-blur-md sm:px-7">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href={`/book?tour=${tour.id}`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#0b1a12] shadow-lg shadow-black/20 transition hover:bg-[#e8f0e9] active:scale-[0.99]"
            style={{ color: "#0b1a12", backgroundColor: "#ffffff" }}
          >
            Book this tour
            <ArrowRight className="h-4 w-4" />
          </Link>
          <div className="flex gap-2.5">
            <Link
              href={`/tours/${tour.id}`}
              className="inline-flex flex-1 items-center justify-center rounded-2xl border border-white/25 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:flex-none"
            >
              Full details
            </Link>
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 text-sm font-semibold transition sm:min-w-[7.5rem] ${
                favorited
                  ? "border-[#52b788]/40 bg-[#52b788]/15 text-[#9ae6bf]"
                  : "border-white/25 text-white hover:bg-white/10"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} />
              {favorited ? "Saved" : "Save"}
            </button>
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] text-white/40">
          No payment now — we confirm dates and send a clear quote first.
        </p>
      </div>
    </motion.div>
  );
}
