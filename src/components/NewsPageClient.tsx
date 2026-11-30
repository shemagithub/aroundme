"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import type { NewsArticle } from "@/data/news";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NewsPageClient({ articles }: { articles: NewsArticle[] }) {
  const [featured, ...rest] = articles;
  const latest = rest.slice(0, 4);
  const corner = useMemo(() => rest.slice(0, 3), [rest]);
  const [cornerIndex, setCornerIndex] = useState(0);

  if (!featured) {
    return (
      <PageShell wide title="News" subtitle="Travel updates from East Africa.">
        <p className="rounded-2xl border border-dashed border-white/20 px-6 py-12 text-center text-white/55">
          No articles published yet.
        </p>
      </PageShell>
    );
  }

  const visibleCorner = [
    corner[cornerIndex % corner.length],
    corner[(cornerIndex + 1) % corner.length],
    corner[(cornerIndex + 2) % corner.length],
  ].filter(Boolean);

  return (
    <PageShell
      wide
      title="News"
      subtitle="Stories and travel updates from Rwanda, Uganda, and Tanzania — trails opening, wildlife seasons, and places worth planning around."
    >
      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6 xl:gap-8">
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="group relative min-h-[22rem] overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04] sm:min-h-[26rem] lg:col-span-8 lg:min-h-[32rem]"
        >
          <Link href={`/news/${featured.id}`} className="absolute inset-0 block">
            <Image
              src={featured.image}
              alt={featured.title}
              fill
              priority
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 66vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />

            <div className="absolute inset-x-3 bottom-3 rounded-[1.35rem] border border-white/15 bg-white/10 p-4 backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:p-6 md:max-w-[92%]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#0b1a12]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d4b483]" />
                {featured.tag}
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold leading-tight text-white sm:text-2xl md:text-3xl xl:text-[2rem]">
                {featured.title}
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70">
                <span>{formatDate(featured.date)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  {featured.readMinutes} min read
                </span>
                <span>{featured.country}</span>
              </div>
            </div>
          </Link>
        </motion.article>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex min-w-0 flex-col rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-4 sm:p-5 lg:col-span-4"
        >
          <div className="mb-4 flex items-end justify-between gap-3">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
              Latest posts
            </h3>
            <Link
              href="/news"
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4b483] transition hover:text-white"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-1 flex-col gap-3">
            {latest.map((article, index) => (
              <Link
                key={article.id}
                href={`/news/${article.id}`}
                className="group flex gap-3 rounded-2xl p-2 transition hover:bg-white/[0.06]"
              >
                <div className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl sm:h-20 sm:w-20">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="80px"
                  />
                </div>
                <div className="min-w-0 flex-1 py-0.5">
                  <h4 className="line-clamp-2 font-[family-name:var(--font-display)] text-sm font-semibold leading-snug text-white/95 sm:text-[15px]">
                    {article.title}
                  </h4>
                  <p className="mt-1.5 text-[11px] text-white/50">
                    {formatDate(article.date)} · {article.readMinutes} min
                  </p>
                </div>
                <span className="sr-only">Article {index + 1}</span>
              </Link>
            ))}
          </div>
        </motion.aside>
      </div>

      {corner.length > 0 ? (
        <section className="mt-12 md:mt-16">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
              Stories corner
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous stories"
                onClick={() =>
                  setCornerIndex((i) => (i - 1 + corner.length) % corner.length)
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next stories"
                onClick={() => setCornerIndex((i) => (i + 1) % corner.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visibleCorner.map((article, index) => (
              <motion.article
                key={`${article.id}-${cornerIndex}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index }}
                className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.04]"
              >
                <Link href={`/news/${article.id}`} className="group block h-full">
                  <div className="relative h-44 overflow-hidden sm:h-48">
                    <Image
                      src={article.image}
                      alt={article.title}
                      fill
                      className="object-cover transition duration-600 group-hover:scale-105"
                      sizes="(max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  <div className="space-y-3 p-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#d4b483]" />
                      {article.tag}
                    </span>
                    <h4 className="font-[family-name:var(--font-display)] text-lg font-semibold leading-snug">
                      {article.title}
                    </h4>
                    <p className="line-clamp-2 text-sm leading-relaxed text-white/60">
                      {article.excerpt}
                    </p>
                    <p className="pt-1 text-xs text-white/45">
                      {formatDate(article.date)} · {article.readMinutes} min read
                    </p>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
