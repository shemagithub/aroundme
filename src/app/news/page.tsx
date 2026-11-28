"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import PageShell from "@/components/PageShell";
import { newsArticles } from "@/data/news";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NewsPage() {
  const [featured, ...rest] = newsArticles;

  return (
    <PageShell
      wide
      title="News"
      subtitle="Stories and travel updates from Rwanda, Uganda, and Tanzania — trails opening, wildlife seasons, and places worth planning around."
    >
      <div className="grid gap-5 lg:grid-cols-12 lg:gap-7 xl:gap-8">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="group relative min-w-0 overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 lg:col-span-8"
        >
          <Link href={`/news/${featured.id}`} className="block h-full">
            <div className="relative h-72 w-full sm:h-80 md:h-[22rem] xl:h-[28rem]">
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                priority
                className="object-cover transition duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
            </div>
            <div className="space-y-3 p-5 sm:p-7 md:p-8 xl:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-white/55">
                <span>{featured.country}</span>
                <span className="h-1 w-1 rounded-full bg-white/40" />
                <span>{featured.tag}</span>
                <span className="h-1 w-1 rounded-full bg-white/40" />
                <span>{formatDate(featured.date)}</span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight md:text-3xl xl:text-4xl">
                {featured.title}
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-white/70 md:text-base">
                {featured.excerpt}
              </p>
              <span className="inline-flex pt-1 text-sm font-semibold text-[#52b788] transition group-hover:text-white">
                Read article →
              </span>
            </div>
          </Link>
        </motion.article>

        <div className="flex min-w-0 flex-col gap-3 sm:gap-4 lg:col-span-4">
          {rest.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.04 }}
              className="min-h-0 flex-1"
            >
              <Link
                href={`/news/${article.id}`}
                className="flex h-full gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/[0.08] sm:gap-4 sm:p-3.5"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24 md:h-28 md:w-28">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover"
                    sizes="112px"
                  />
                </div>
                <div className="min-w-0 flex-1 py-0.5 pr-1">
                  <p className="mb-1 text-[11px] uppercase tracking-[0.16em] text-white/50">
                    {article.country} · {formatDate(article.date)}
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-semibold leading-snug sm:text-base md:text-lg">
                    {article.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/60 sm:text-sm">
                    {article.excerpt}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
