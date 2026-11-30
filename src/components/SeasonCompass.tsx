"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CloudRain,
  Compass,
  Footprints,
  Sunrise,
  Users,
  Waves,
} from "lucide-react";
import {
  compassCountries,
  getMonthField,
  monthNames,
  type CompassCountryId,
} from "@/data/season-compass";

function meter(label: string, level: "low" | "mid" | "high", accent: string) {
  const fill = level === "low" ? 32 : level === "mid" ? 62 : 92;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-[0.14em]">
        <span className="text-white/45">{label}</span>
        <span className="font-semibold text-white/75">
          {level === "low" ? "Soft" : level === "mid" ? "Steady" : "High"}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent }}
          initial={{ width: 0 }}
          animate={{ width: `${fill}%` }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

function crowdLevel(crowds: string): "low" | "mid" | "high" {
  if (crowds === "Quiet") return "low";
  if (crowds === "Busy") return "high";
  return "mid";
}

function paceLevel(pace: string): "low" | "mid" | "high" {
  if (pace === "Gentle") return "low";
  if (pace === "Demanding") return "high";
  return "mid";
}

function rainLevel(rain: string): "low" | "mid" | "high" {
  if (rain === "Dry air" || rain === "Mist & clear") return "low";
  if (rain === "Long rains") return "high";
  return "mid";
}

export default function SeasonCompass() {
  const now = new Date();
  const [countryId, setCountryId] = useState<CompassCountryId>("rwanda");
  const [month, setMonth] = useState(now.getMonth());

  const country = useMemo(
    () => compassCountries.find((c) => c.id === countryId) || compassCountries[0],
    [countryId],
  );
  const field = getMonthField(countryId, month);

  return (
    <div className="space-y-6">
      {/* Intro strip */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-5 py-4 md:px-6">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4b483]">
            <Compass size={14} /> Season Compass
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/65 md:text-[15px]">
            Most travel sites hide the real decision: which month matches wildlife,
            permits, trek pace, and quiet. This desk makes East Africa’s seasons
            readable — with a grace note for the journey itself.
          </p>
        </div>
        <p className="text-xs text-white/40">
          Local desk view · not a weather forecast
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        {/* Controls + hero */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {compassCountries.map((c) => {
              const active = c.id === countryId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCountryId(c.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                    active
                      ? "bg-[#d4b483] text-[#0b1a12]"
                      : "border border-white/15 bg-white/5 text-white/65 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10">
            <div className="relative aspect-[16/11] min-h-[240px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={country.id}
                  initial={{ opacity: 0.4, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={country.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 1280px) 100vw, 50vw"
                    priority
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a12] via-[#0b1a12]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
                  {monthNames[month]}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold md:text-4xl">
                  {country.name}
                </h2>
                <p className="mt-2 max-w-md text-sm text-white/70">{country.tagline}</p>
              </div>
            </div>
          </div>

          {/* Month dial */}
          <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
                Month dial
              </p>
              <p className="text-sm font-semibold text-[#d4b483]">
                {monthNames[month]}
              </p>
            </div>
            <input
              type="range"
              min={0}
              max={11}
              step={1}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="compass-range w-full"
              aria-label="Select month"
            />
            <div className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
              {monthNames.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setMonth(i)}
                  className={`rounded-lg py-1.5 text-[10px] font-semibold uppercase tracking-wide transition ${
                    month === i
                      ? "bg-[#d4b483] text-[#0b1a12]"
                      : "bg-white/5 text-white/45 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {name.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Field card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${countryId}-${month}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col rounded-[1.75rem] border border-white/10 bg-[#14261c]/55 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] md:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
                  Field conditions
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold md:text-3xl">
                  {monthNames[month]} in {country.name}
                </h3>
              </div>
              <div className="rounded-2xl border border-[#d4b483]/35 bg-[#d4b483]/10 px-3 py-2 text-right">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d4b483]">
                  <Sunrise size={12} /> Sunrise ≈
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  {field.sunriseApprox}
                </p>
              </div>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-white/80">
              {field.wildlife}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  <Footprints size={12} /> Trek pace
                </p>
                <p className="mt-1 text-lg font-semibold">{field.trekPace}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  <CloudRain size={12} /> Rain mood
                </p>
                <p className="mt-1 text-lg font-semibold">{field.rainMood}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  <Users size={12} /> Crowds
                </p>
                <p className="mt-1 text-lg font-semibold">{field.crowds}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-black/15 px-4 py-4">
              {meter("Crowd pressure", crowdLevel(field.crowds), country.accent)}
              {meter("Trek demand", paceLevel(field.trekPace), "#d4b483")}
              {meter("Rain weight", rainLevel(field.rainMood), "#52b788")}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                Permit & booking note
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                {field.permitNote}
              </p>
            </div>

            <div className="mt-5 rounded-2xl border border-[#d4b483]/35 bg-gradient-to-br from-[#d4b483]/15 to-transparent px-4 py-4">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d4b483]">
                <Waves size={12} /> Grace note
              </p>
              <p className="mt-2 font-[family-name:var(--font-logo)] text-lg italic leading-snug text-[#f3efe6] md:text-xl">
                “{field.graceNote}”
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {field.bestFor.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/75"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Link
                href={`/explore?country=${encodeURIComponent(country.name)}`}
                className="btn-pill btn-pill-accent"
              >
                See {country.name} tours
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/book?month=${month + 1}&country=${country.id}`}
                className="btn-pill btn-pill-ghost"
              >
                Ask desk about {monthNames[month]}
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
