"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CalendarCheck2, Compass, MessageCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import BookingForm from "@/components/BookingForm";
import {
  getTourById as staticGetTour,
  type Country,
  type TourWithCountry,
} from "@/data/destinations";
import { monthNames, type CompassCountryId } from "@/data/season-compass";

function BookContent() {
  const params = useSearchParams();
  const tourId = params.get("tour") || "";
  const monthParam = Number(params.get("month") || "");
  const countryParam = (params.get("country") || "") as CompassCountryId | "";
  const compassMonth =
    monthParam >= 1 && monthParam <= 12 ? monthNames[monthParam - 1] : null;
  const [tours, setTours] = useState<TourWithCountry[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selected, setSelected] = useState(tourId ? staticGetTour(tourId) : undefined);

  useEffect(() => {
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.tours) {
          setTours(data.tours);
          if (tourId) {
            setSelected(data.tours.find((t: TourWithCountry) => t.id === tourId));
          }
        }
        if (data.countries) setCountries(data.countries);
      })
      .catch(() => undefined);
  }, [tourId]);

  return (
    <PageShell
      wide
      title="Book a trip"
      subtitle="Share your dates and preferred tour with Peniel-Que Travels. No payment now — we confirm availability, permits, and a clear quote first."
    >
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              How booking works
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              <li className="flex gap-3">
                <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>Choose a tour and preferred start date.</span>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>We reply within one business day with availability.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-glow" />
                <span>Confirm your quote, then we lock permits and lodges.</span>
              </li>
            </ul>
          </div>

          {selected && (
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
              <p className="text-xs uppercase tracking-[0.16em] text-white/45">
                Selected tour
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold">
                {selected.name}
              </p>
              <p className="mt-1 text-sm text-white/60">
                {selected.countryName} · {selected.duration}
              </p>
              <Link
                href={`/tours/${selected.id}`}
                className="mt-4 inline-flex text-sm font-semibold text-glow"
              >
                Review tour details →
              </Link>
            </div>
          )}

          {compassMonth ? (
            <div className="rounded-[1.5rem] border border-[#d4b483]/35 bg-[#d4b483]/10 p-6">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4b483]">
                <Compass size={13} /> From Season Compass
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                You’re asking about{" "}
                <span className="font-semibold text-white">{compassMonth}</span>
                {countryParam ? (
                  <>
                    {" "}
                    in{" "}
                    <span className="font-semibold capitalize text-white">
                      {countryParam}
                    </span>
                  </>
                ) : null}
                . Mention preferred parks or pace in the notes — we confirm permits
                against that window.
              </p>
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 text-sm text-white/65">
              Unsure which month fits?{" "}
              <Link
                href="/compass"
                className="font-semibold text-[#d4b483] underline-offset-2 hover:underline"
              >
                Open Season Compass
              </Link>{" "}
              for wildlife, permits, and trek pace by month.
            </div>
          )}

          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 text-sm text-white/65">
            Prefer to browse first?{" "}
            <Link href="/explore" className="font-semibold text-white underline-offset-2 hover:underline">
              Explore all tours
            </Link>{" "}
            or message us via{" "}
            <Link href="/contact" className="font-semibold text-white underline-offset-2 hover:underline">
              Contact
            </Link>
            .
          </div>
        </motion.aside>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
        >
          <BookingForm
            defaultTourId={tourId}
            countries={countries.length ? countries : undefined}
            tours={tours.length ? tours : undefined}
          />
        </motion.div>
      </div>
    </PageShell>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <PageShell title="Book a trip" subtitle="Loading booking form…">
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-white/5" />
        </PageShell>
      }
    >
      <BookContent />
    </Suspense>
  );
}
