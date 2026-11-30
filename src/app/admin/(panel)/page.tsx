import Link from "next/link";
import { prisma } from "@backend/db";
import { statsService } from "@backend";
import {
  ArrowUpRight,
  CalendarCheck2,
  Globe2,
  ImageIcon,
  Inbox,
  MapPinned,
  Newspaper,
} from "lucide-react";
import { Badge, Card, Sparkline } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, recentTours, recentNews, countries, recentBookings] =
    await Promise.all([
      statsService.getAdminStats(),
      prisma.tour.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { country: { select: { name: true } } },
      }),
      prisma.newsArticle.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.country.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { tours: true } } },
      }),
      prisma.bookingRequest.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const totalTours = Math.max(stats.tours, 1);
  const countryShare = countries.map((c) => ({
    name: c.name,
    count: c._count.tours,
    pct: Math.round((c._count.tours / totalTours) * 100),
  }));

  const cards = [
    {
      label: "New bookings",
      value: stats.newBookings,
      sub: `${stats.bookings} total requests`,
      spark: [1, 2, 2, 3, 4, 3, 5, stats.newBookings],
      dark: true,
    },
    {
      label: "Unread mail",
      value: stats.mailboxUnread,
      sub: "mailbox inbox",
      spark: [2, 3, 2, 4, 5, 4, 6, stats.mailboxUnread],
      tone: "success" as const,
    },
    {
      label: "Published tours",
      value: stats.publishedTours,
      sub: `${stats.tours} total`,
      spark: [4, 6, 5, 8, 7, 9, 11, stats.publishedTours],
      tone: "success" as const,
    },
    {
      label: "News stories",
      value: stats.news,
      sub: `${stats.publishedNews} live`,
      spark: [2, 3, 3, 4, 5, 5, 6, stats.news],
      tone: "success" as const,
    },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--admin-ink)] sm:text-[1.9rem]">
            Content Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">
            Overview of tours, news, images, and destinations in MySQL.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/mailbox"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--admin-border)] bg-[var(--admin-card)] px-4 py-2.5 text-sm font-semibold text-[var(--admin-ink)] transition hover:bg-[var(--admin-soft)]"
          >
            <Inbox size={16} /> Mailbox
            {stats.mailboxUnread > 0 ? (
              <span className="rounded-full bg-[#d4b483] px-2 py-0.5 text-[10px] text-[var(--admin-ink)]">
                {stats.mailboxUnread}
              </span>
            ) : null}
          </Link>
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1a12] px-4 py-2.5 text-sm font-semibold text-[#d4b483] transition hover:bg-[#14261c]"
          >
            <CalendarCheck2 size={16} /> Bookings
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} dark={card.dark} className="overflow-hidden">
            <p className={`text-sm ${card.dark ? "text-white/55" : "text-[var(--admin-muted)]"}`}>
              {card.label}
            </p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <div>
                <p className="text-3xl font-bold tracking-tight">{card.value}</p>
                <p
                  className={`mt-1 text-xs ${
                    card.dark ? "text-[#d4b483]" : "text-emerald-700"
                  }`}
                >
                  {card.sub}
                </p>
              </div>
              <div className="w-24 shrink-0">
                <Sparkline
                  values={card.spark}
                  color={card.dark ? "#d4b483" : "#52b788"}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Middle row */}
      <div className="mt-4 grid gap-3 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Tour inventory
              </h2>
              <p className="text-xs text-[var(--admin-faint)]">Published vs total catalog</p>
            </div>
            <Badge tone="info">{stats.publishedTours}/{stats.tours} live</Badge>
          </div>
          <div className="relative h-40 overflow-hidden rounded-xl bg-[var(--admin-soft)]">
            <svg viewBox="0 0 400 160" className="h-full w-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="tourFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4b483" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#d4b483" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,120 C40,110 70,70 110,85 C150,100 180,40 220,55 C260,70 300,30 340,45 C370,55 390,35 400,40 L400,160 L0,160 Z"
                fill="url(#tourFill)"
              />
              <path
                d="M0,120 C40,110 70,70 110,85 C150,100 180,40 220,55 C260,70 300,30 340,45 C370,55 390,35 400,40"
                fill="none"
                stroke="#d4b483"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute right-4 top-4 rounded-xl bg-[#0b1a12] px-3 py-2 text-xs text-[#f3efe6] shadow-lg">
              <span className="text-[#d4b483]">{stats.publishedTours}</span> tours published
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
            Tours by country
          </h2>
          <p className="mt-1 text-xs text-[var(--admin-faint)]">Share of explore catalog</p>
          <div className="mt-5 flex items-center gap-5">
            <div
              className="relative h-28 w-28 shrink-0 rounded-full"
              style={{
                background: `conic-gradient(${countryShare
                  .map((c, i) => {
                    const colors = ["#0b1a12", "#d4b483", "#52b788", "#1f4d38"];
                    const start = countryShare
                      .slice(0, i)
                      .reduce((a, x) => a + x.pct, 0);
                    return `${colors[i % colors.length]} ${start}% ${start + c.pct}%`;
                  })
                  .join(", ")})`,
              }}
            >
              <div className="absolute inset-3 flex items-center justify-center rounded-full bg-[var(--admin-card)] text-center">
                <div>
                  <p className="text-lg font-bold">{stats.tours}</p>
                  <p className="text-[10px] text-[var(--admin-faint)]">tours</p>
                </div>
              </div>
            </div>
            <ul className="min-w-0 flex-1 space-y-2.5">
              {countryShare.map((c, i) => {
                const colors = ["#0b1a12", "#d4b483", "#52b788"];
                return (
                  <li key={c.name} className="flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-2 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: colors[i % colors.length] }}
                      />
                      {c.name}
                    </span>
                    <span className="font-semibold text-[var(--admin-ink)]0">{c.pct}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>
      </div>

      {/* Bottom tables */}
      <div className="mt-4 grid gap-3 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Recent tours
            </h2>
            <Link href="/admin/tours" className="text-xs font-semibold text-[#5c4a28]">
              View all
            </Link>
          </div>
          <ul className="space-y-3">
            {recentTours.map((tour) => (
              <li key={tour.id} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--admin-soft)]">
                  <MapPinned size={16} className="text-[#1f4d38]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{tour.name}</p>
                  <p className="truncate text-xs text-[var(--admin-faint)]">
                    {tour.country?.name} · ${tour.priceFrom}
                  </p>
                </div>
                <Badge tone={tour.published ? "success" : "warn"}>
                  {tour.published ? "Live" : "Hidden"}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Recent news
            </h2>
            <Link href="/admin/news" className="text-xs font-semibold text-[#5c4a28]">
              View all
            </Link>
          </div>
          <ul className="space-y-3">
            {recentNews.map((article) => (
              <li key={article.id} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1a12] text-xs font-bold uppercase text-[#d4b483]">
                  {article.country.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{article.title}</p>
                  <p className="text-xs text-[var(--admin-faint)]">
                    {article.date.toISOString().slice(0, 10)}
                  </p>
                </div>
                <Badge tone={article.published ? "success" : "warn"}>
                  {article.published ? "Live" : "Draft"}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
              Recent bookings
            </h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-[#5c4a28]">
              View all
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-[var(--admin-faint)]">No booking requests yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentBookings.map((booking) => (
                <li key={booking.id} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1a12] text-xs font-bold uppercase text-[#d4b483]">
                    {booking.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{booking.name}</p>
                    <p className="truncate text-xs text-[var(--admin-faint)]">
                      {booking.tourName} · {booking.startDate.toISOString().slice(0, 10)}
                    </p>
                  </div>
                  <Badge tone={booking.status === "new" ? "info" : "success"}>
                    {booking.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              href="/admin/mailbox"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 py-2 text-xs font-semibold"
            >
              <Inbox size={13} /> Mailbox
            </Link>
            <Link
              href="/admin/countries"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-card)] px-3 py-2 text-xs font-semibold"
            >
              <Globe2 size={13} /> Countries
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
