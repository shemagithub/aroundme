"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock3,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BookingForm from "@/components/BookingForm";
import {
  formatUsd,
  getAllTours as staticGetAllTours,
  getTourById as staticGetTour,
  type TourWithCountry,
} from "@/data/destinations";
import { readFavorites, toggleFavoriteId } from "@/lib/favorites";

export default function TourDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [tours, setTours] = useState<TourWithCountry[]>(staticGetAllTours());
  const tour = useMemo(
    () => tours.find((t) => t.id === params.id) ?? staticGetTour(params.id),
    [tours, params.id],
  );
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.tours) setTours(data.tours);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!tour) return;
    setFavorited(readFavorites().includes(tour.id));
  }, [tour]);

  if (!tour) {
    return (
      <div className="page-scroll flex min-h-dvh flex-col bg-ink text-white">
        <SiteHeader variant="solid" />
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 text-center">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Tour not found
          </h1>
          <Link href="/explore" className="mt-4 text-glow">
            Back to Explore →
          </Link>
        </div>
      </div>
    );
  }

  const related = tours
    .filter((t) => t.countryId === tour.countryId && t.id !== tour.id)
    .slice(0, 3);

  return (
    <div className="page-scroll relative min-h-dvh overflow-y-auto bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(45,106,79,0.3),_transparent_50%)]"
      />
      <SiteHeader variant="solid" />

      <main className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-6 md:px-10 md:pb-24">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.85fr]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="relative h-72 overflow-hidden rounded-[1.75rem] md:h-[28rem]">
              <Image
                src={tour.image}
                alt={tour.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 65vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/70">
                    {tour.countryName} · {tour.tag}
                  </p>
                  <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold md:text-5xl">
                    {tour.name}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleFavoriteId(tour.id);
                    setFavorited((v) => !v);
                  }}
                  className="btn-pill btn-pill-primary h-11 gap-2"
                >
                  <Bookmark className={`h-4 w-4 ${favorited ? "fill-forest text-forest" : ""}`} />
                  {favorited ? "Saved" : "Save"}
                </button>
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Clock3, label: "Duration", value: tour.duration },
                { icon: Calendar, label: "Best season", value: tour.bestSeason },
                { icon: Users, label: "Group", value: tour.groupSize },
                { icon: ShieldCheck, label: "Level", value: tour.difficulty },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-white/45">
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {tour.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  {tour.rating.toFixed(1)} · {tour.reviews} reviews
                </span>
              </div>
              <p className="max-w-3xl text-base leading-relaxed text-white/75">
                {tour.summary}
              </p>
              <ul className="grid gap-2 sm:grid-cols-3">
                {tour.highlights.map((h) => (
                  <li
                    key={h}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
                  >
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {related.length > 0 && (
              <div className="mt-12">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  More in {tour.countryName}
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      href={`/tours/${item.id}`}
                      className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
                    >
                      <div className="relative h-28">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="text-xs text-white/50">from {formatUsd(item.priceFrom)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="h-fit space-y-4 lg:sticky lg:top-28"
          >
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
              <p className="text-xs uppercase tracking-[0.18em] text-white/45">From</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold">
                {formatUsd(tour.priceFrom)}
                <span className="text-base font-medium text-white/50"> / person</span>
              </p>
              <p className="mt-3 text-xs leading-relaxed text-white/45">
                Includes guided activities listed for this tour. Park fees and gorilla permits may
                be quoted separately depending on season.
              </p>
              <Link
                href={`/book?tour=${tour.id}`}
                className="btn-pill btn-pill-primary btn-pill-block mt-4 py-3.5"
              >
                Book this tour
              </Link>
            </div>
            <BookingForm defaultTourId={tour.id} compact />
            <Link href="/contact" className="inline-flex text-sm font-semibold text-glow">
              Ask a travel designer →
            </Link>
          </motion.aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
