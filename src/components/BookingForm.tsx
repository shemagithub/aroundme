"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import {
  countries as staticCountries,
  formatUsd,
  getAllTours as staticGetAllTours,
  type Country,
  type TourWithCountry,
} from "@/data/destinations";

type BookingFormProps = {
  defaultTourId?: string;
  compact?: boolean;
  countries?: Country[];
  tours?: TourWithCountry[];
};

export default function BookingForm({
  defaultTourId = "",
  compact = false,
  countries: countriesProp,
  tours: toursProp,
}: BookingFormProps) {
  const [countries, setCountries] = useState<Country[]>(
    countriesProp || staticCountries,
  );
  const [tours, setTours] = useState<TourWithCountry[]>(
    toursProp || staticGetAllTours(),
  );
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tourId, setTourId] = useState(defaultTourId);
  const [guests, setGuests] = useState(2);
  const [startDate, setStartDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (defaultTourId) setTourId(defaultTourId);
  }, [defaultTourId]);

  useEffect(() => {
    if (countriesProp && toursProp) {
      setCountries(countriesProp);
      setTours(toursProp);
      return;
    }
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.countries)) setCountries(data.countries);
        if (Array.isArray(data.tours)) setTours(data.tours);
      })
      .catch(() => undefined);
  }, [countriesProp, toursProp]);

  const selected = useMemo(() => tours.find((t) => t.id === tourId), [tours, tourId]);
  const estimate = selected ? selected.priceFrom * guests : 0;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const countryName =
        selected?.countryName ||
        countries.find((c) => c.tours.some((t) => t.id === tourId))?.name ||
        "";
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          tourId,
          tourName: selected?.name || tourId,
          countryName,
          guests,
          startDate,
          notes,
          estimateUsd: estimate,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { error?: string }).error || "Could not send request");
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send request");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-[1.5rem] border border-glow/30 bg-glow/10 px-6 py-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-glow" />
        <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold">
          Booking request sent
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
          Thanks{name ? `, ${name}` : ""}. The Peniel-Que Travels desk will confirm availability and
          reply within one business day
          {selected ? ` about ${selected.name}` : ""}.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="btn-pill btn-pill-ghost mt-6"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`rounded-[1.75rem] border border-white/10 bg-white/5 ${
        compact ? "p-5" : "p-6 md:p-8"
      }`}
    >
      <div className={`grid gap-4 ${compact ? "" : "md:grid-cols-2"}`}>
        <label className="block text-sm">
          <span className="mb-2 block text-white/60">Full name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
            placeholder="Your name"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block text-white/60">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
            placeholder="you@email.com"
          />
        </label>
      </div>

      <div className={`mt-4 grid gap-4 ${compact ? "" : "md:grid-cols-2"}`}>
        <label className="block text-sm">
          <span className="mb-2 block text-white/60">Phone / WhatsApp</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
            placeholder="+250…"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block text-white/60">Travelers</span>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-4 block text-sm">
        <span className="mb-2 block text-white/60">Tour</span>
        <select
          required
          value={tourId}
          onChange={(e) => setTourId(e.target.value)}
          className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
        >
          <option value="" disabled>
            Choose a tour
          </option>
          {countries.map((country) => (
            <optgroup key={country.id} label={country.name}>
              {country.tours.map((tour) => (
                <option key={tour.id} value={tour.id}>
                  {tour.name} — from {formatUsd(tour.priceFrom)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      <label className="mt-4 block text-sm">
        <span className="mb-2 block text-white/60">Preferred start date</span>
        <input
          required
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
        />
      </label>

      <label className="mt-4 block text-sm">
        <span className="mb-2 block text-white/60">Notes (optional)</span>
        <textarea
          rows={compact ? 3 : 4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full resize-y rounded-2xl border border-white/15 bg-black/20 px-4 py-3 outline-none transition focus:border-white/40"
          placeholder="Lodge style, pace, special occasions…"
        />
      </label>

      {selected && (
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/25 px-4 py-3 text-sm">
          <span className="text-white/55">Estimated total</span>
          <span className="font-semibold">{formatUsd(estimate)}</span>
        </div>
      )}

      {error ? (
        <p className="mt-4 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="btn-pill btn-pill-primary btn-pill-block mt-5 py-3.5 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Request to book"}
        <Send className="h-4 w-4" />
      </button>
      <p className="mt-3 text-center text-xs text-white/45">
        No payment now — we confirm dates, permits, and a clear quote first.
      </p>
    </form>
  );
}
