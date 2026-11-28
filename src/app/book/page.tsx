"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CalendarCheck2, MessageCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import BookingForm from "@/components/BookingForm";
import { getTourById } from "@/data/destinations";

function BookContent() {
  const params = useSearchParams();
  const tourId = params.get("tour") || "";
  const selected = tourId ? getTourById(tourId) : undefined;

  return (
    <PageShell
      wide
      title="Book a trip"
      subtitle="Tell us your dates and preferred tour. No payment now — we confirm availability, permits, and a clear quote first."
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
          <BookingForm defaultTourId={tourId} />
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
