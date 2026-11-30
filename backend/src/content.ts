import { prisma } from "./db";
import {
  countries as staticCountries,
  getAllTours as staticGetAllTours,
  getTourById as staticGetTourById,
  type Country,
  type TourWithCountry,
} from "../../src/data/destinations";
import {
  newsArticles as staticNews,
  getArticleById as staticGetArticle,
  type NewsArticle,
} from "../../src/data/news";
import { brand as staticBrand } from "../../src/lib/brand";
import { defaultSocialSettings } from "../../src/lib/social";

function mapCountry(row: {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  accent: string;
  tours: Array<{
    id: string;
    name: string;
    location: string;
    image: string;
    tag: string;
    priceFrom: number;
    duration: string;
    rating: number;
    reviews: number;
    difficulty: string;
    bestSeason: string;
    groupSize: string;
    highlights: unknown;
    summary: string;
  }>;
}): Country {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    heroImage: row.heroImage,
    accent: row.accent,
    tours: row.tours.map((t) => ({
      id: t.id,
      name: t.name,
      location: t.location,
      image: t.image,
      tag: t.tag,
      priceFrom: t.priceFrom,
      duration: t.duration,
      rating: t.rating,
      reviews: t.reviews,
      difficulty: t.difficulty as "Easy" | "Moderate" | "Challenging",
      bestSeason: t.bestSeason,
      groupSize: t.groupSize,
      highlights: Array.isArray(t.highlights) ? (t.highlights as string[]) : [],
      summary: t.summary,
    })),
  };
}

export async function getCountries(): Promise<Country[]> {
  try {
    const rows = await prisma.country.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
      include: {
        tours: { where: { published: true }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (!rows.length) return staticCountries;
    return rows.map(mapCountry);
  } catch {
    return staticCountries;
  }
}

export async function getAllTours(): Promise<TourWithCountry[]> {
  try {
    const countries = await getCountries();
    return countries.flatMap((country) =>
      country.tours.map((tour) => ({
        ...tour,
        countryId: country.id,
        countryName: country.name,
        accent: country.accent,
      })),
    );
  } catch {
    return staticGetAllTours();
  }
}

export async function getTourById(id: string) {
  try {
    const tours = await getAllTours();
    return tours.find((t) => t.id === id) ?? staticGetTourById(id);
  } catch {
    return staticGetTourById(id);
  }
}

export async function getNewsArticles(): Promise<NewsArticle[]> {
  try {
    const rows = await prisma.newsArticle.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
    });
    if (!rows.length) return staticNews;
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: row.excerpt,
      country: row.country as NewsArticle["country"],
      date: row.date.toISOString().slice(0, 10),
      tag: row.tag,
      image: row.image,
      readMinutes: row.readMinutes,
      relatedTourId: row.relatedTourId ?? undefined,
      body: Array.isArray(row.body) ? (row.body as string[]) : [],
    }));
  } catch {
    return staticNews;
  }
}

export async function getNewsArticleById(id: string) {
  const articles = await getNewsArticles();
  return articles.find((a) => a.id === id) ?? staticGetArticle(id);
}

function baseSettings() {
  return {
    siteName: staticBrand.name,
    tagline: staticBrand.tagline,
    email: staticBrand.email,
    phone: staticBrand.phone,
    desks: staticBrand.desks,
    description: staticBrand.description,
    logoOnDark: "/images/brand/logo-mark-on-dark.png",
    logoOnLight: "/images/brand/logo-mark.png",
    ...defaultSocialSettings,
  };
}

export async function getSettings() {
  try {
    const rows = await prisma.setting.findMany();
    if (!rows.length) return baseSettings();
    return {
      ...baseSettings(),
      ...Object.fromEntries(rows.map((r) => [r.key, r.value])),
    } as Record<string, string>;
  } catch {
    return baseSettings();
  }
}

export async function getPublicContent() {
  const [countries, tours, news, settings] = await Promise.all([
    getCountries(),
    getAllTours(),
    getNewsArticles(),
    getSettings(),
  ]);
  return { countries, tours, news, settings };
}
