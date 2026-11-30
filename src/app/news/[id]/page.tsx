"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  getArticleById,
  newsArticles as staticNews,
  type NewsArticle,
} from "@/data/news";
import {
  formatUsd,
  getTourById as staticGetTour,
  type TourWithCountry,
} from "@/data/destinations";
import { parseBlogBody } from "@/lib/blog-body";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const [articles, setArticles] = useState<NewsArticle[]>(staticNews);
  const [tours, setTours] = useState<TourWithCountry[]>([]);

  useEffect(() => {
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.news) setArticles(data.news);
        if (data?.tours) setTours(data.tours);
      })
      .catch(() => undefined);
  }, []);

  const article = useMemo(
    () => articles.find((a) => a.id === params.id) ?? getArticleById(params.id),
    [articles, params.id],
  );
  const relatedTour = article?.relatedTourId
    ? tours.find((t) => t.id === article.relatedTourId) ||
      staticGetTour(article.relatedTourId)
    : undefined;
  const moreStories = articles
    .filter((item) => item.id !== article?.id)
    .slice(0, 3);

  if (!article) {
    return (
      <div className="page-scroll min-h-dvh bg-ink text-white">
        <SiteHeader variant="solid" />
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Article not found
          </h1>
          <Link href="/news" className="mt-4 inline-flex text-glow">
            Back to News →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-scroll relative min-h-dvh overflow-y-auto bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(45,106,79,0.28),_transparent_50%)]"
      />
      <SiteHeader variant="solid" />

      <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 md:px-8 md:pb-24 xl:max-w-6xl xl:px-12">
        <Link
          href="/news"
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          All news
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-white/55">
            <span>{article.country}</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span>{article.tag}</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span>{formatDate(article.date)}</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span className="inline-flex items-center gap-1 normal-case tracking-normal">
              <Clock3 className="h-3.5 w-3.5" />
              {article.readMinutes} min read
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold leading-tight md:text-5xl">
            {article.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
            {article.excerpt}
          </p>

          <div className="relative mt-8 h-64 overflow-hidden rounded-[1.75rem] md:h-[26rem]">
            <Image
              src={article.image}
              alt={article.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 896px) 100vw, 896px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
          </div>

          <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-white/80 md:text-base">
            {parseBlogBody(article.body).map((block, index) => {
              if (block.type === "heading") {
                return (
                  <h2
                    key={`h-${index}`}
                    className="font-[family-name:var(--font-display)] text-2xl font-semibold text-white md:text-3xl"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "image") {
                return (
                  <figure
                    key={`img-${index}`}
                    className="overflow-hidden rounded-[1.5rem] border border-white/10"
                  >
                    <div className="relative h-56 w-full sm:h-72 md:h-80">
                      <Image
                        src={block.src}
                        alt={block.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 896px) 100vw, 896px"
                      />
                    </div>
                    {block.alt ? (
                      <figcaption className="bg-white/5 px-4 py-2.5 text-xs text-white/50">
                        {block.alt}
                      </figcaption>
                    ) : null}
                  </figure>
                );
              }
              return (
                <p key={`p-${index}`}>
                  {block.text.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
                    const bold = part.match(/^\*\*([^*]+)\*\*$/);
                    if (bold) return <strong key={j}>{bold[1]}</strong>;
                    return <span key={j}>{part}</span>;
                  })}
                </p>
              );
            })}
          </div>
        </motion.article>

        {relatedTour && (
          <aside className="mt-12 overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/5">
            <div className="grid md:grid-cols-[0.9fr_1.1fr]">
              <div className="relative min-h-48">
                <Image
                  src={relatedTour.image}
                  alt={relatedTour.name}
                  fill
                  className="object-cover"
                  sizes="400px"
                />
              </div>
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="text-xs uppercase tracking-[0.16em] text-white/45">
                  Related tour
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">
                  {relatedTour.name}
                </h2>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/60">
                  <MapPin className="h-3.5 w-3.5" />
                  {relatedTour.location}
                </p>
                <p className="mt-3 text-sm text-white/70">{relatedTour.summary}</p>
                <p className="mt-3 text-sm font-semibold">
                  from {formatUsd(relatedTour.priceFrom)}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/book?tour=${relatedTour.id}`}
                    className="btn-pill btn-pill-primary"
                  >
                    Book this trip
                  </Link>
                  <Link
                    href={`/tours/${relatedTour.id}`}
                    className="btn-pill btn-pill-ghost"
                  >
                    Tour details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        )}

        <section className="mt-14">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            More stories
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {moreStories.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.id}`}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
              >
                <div className="relative h-32">
                  <Image src={item.image} alt={item.title} fill className="object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-white/45">
                    {item.country}
                  </p>
                  <h3 className="mt-1 text-sm font-semibold leading-snug">{item.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
