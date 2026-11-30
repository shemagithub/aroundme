import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { countries } from "../../src/data/destinations";
import { newsArticles } from "../../src/data/news";
import { brand } from "../../src/lib/brand";
import { defaultSocialSettings } from "../../src/lib/social";

const prisma = new PrismaClient();

async function main() {
  const password = process.env.ADMIN_PASSWORD || "penielque-admin";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email: "admin@penielque.travel" },
    update: { passwordHash },
    create: {
      email: "admin@penielque.travel",
      name: "Peniel-Que Admin",
      passwordHash,
    },
  });

  for (const [index, country] of countries.entries()) {
    await prisma.country.upsert({
      where: { id: country.id },
      update: {
        name: country.name,
        tagline: country.tagline,
        description: country.description,
        heroImage: country.heroImage,
        accent: country.accent,
        sortOrder: index,
        published: true,
      },
      create: {
        id: country.id,
        name: country.name,
        tagline: country.tagline,
        description: country.description,
        heroImage: country.heroImage,
        accent: country.accent,
        sortOrder: index,
        published: true,
      },
    });

    for (const [tourIndex, tour] of country.tours.entries()) {
      await prisma.tour.upsert({
        where: { id: tour.id },
        update: {
          countryId: country.id,
          name: tour.name,
          location: tour.location,
          image: tour.image,
          tag: tour.tag,
          priceFrom: tour.priceFrom,
          duration: tour.duration,
          rating: tour.rating,
          reviews: tour.reviews,
          difficulty: tour.difficulty,
          bestSeason: tour.bestSeason,
          groupSize: tour.groupSize,
          highlights: tour.highlights,
          summary: tour.summary,
          sortOrder: tourIndex,
          published: true,
        },
        create: {
          id: tour.id,
          countryId: country.id,
          name: tour.name,
          location: tour.location,
          image: tour.image,
          tag: tour.tag,
          priceFrom: tour.priceFrom,
          duration: tour.duration,
          rating: tour.rating,
          reviews: tour.reviews,
          difficulty: tour.difficulty,
          bestSeason: tour.bestSeason,
          groupSize: tour.groupSize,
          highlights: tour.highlights,
          summary: tour.summary,
          sortOrder: tourIndex,
          published: true,
        },
      });
    }
  }

  for (const [index, article] of newsArticles.entries()) {
    await prisma.newsArticle.upsert({
      where: { id: article.id },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        country: article.country,
        date: new Date(article.date),
        tag: article.tag,
        image: article.image,
        readMinutes: article.readMinutes,
        relatedTourId: article.relatedTourId ?? null,
        body: article.body,
        published: true,
        sortOrder: index,
      },
      create: {
        id: article.id,
        title: article.title,
        excerpt: article.excerpt,
        country: article.country,
        date: new Date(article.date),
        tag: article.tag,
        image: article.image,
        readMinutes: article.readMinutes,
        relatedTourId: article.relatedTourId ?? null,
        body: article.body,
        published: true,
        sortOrder: index,
      },
    });
  }

  const media = [
    { path: "/images/rwanda/hero.jpg", label: "Rwanda hero", category: "rwanda" },
    { path: "/images/uganda/hero.jpg", label: "Uganda hero", category: "uganda" },
    { path: "/images/tanzania/hero.jpg", label: "Tanzania hero", category: "tanzania" },
    { path: "/images/brand/logo-mark.png", label: "Brand mark", category: "brand" },
    { path: "/images/brand/logo-mark-on-dark.png", label: "Brand mark (dark)", category: "brand" },
    ...countries.flatMap((c) =>
      c.tours.map((t) => ({
        path: t.image,
        label: t.name,
        category: c.id,
      })),
    ),
  ];

  for (const item of media) {
    await prisma.mediaAsset.upsert({
      where: { path: item.path },
      update: { label: item.label, category: item.category },
      create: {
        path: item.path,
        label: item.label,
        category: item.category,
        alt: item.label,
      },
    });
  }

  const settings: Record<string, string> = {
    siteName: brand.name,
    tagline: brand.tagline,
    email: brand.email,
    phone: brand.phone,
    desks: brand.desks,
    description: brand.description,
    logoOnDark: "/images/brand/logo-mark-on-dark.png",
    logoOnLight: "/images/brand/logo-mark.png",
    ...defaultSocialSettings,
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({
      where: { key },
      // Keep admin-edited social/logo assets; refresh core brand fields on seed
      update:
        key.startsWith("social") || key.startsWith("logo") ? {} : { value },
      create: { key, value },
    });
  }

  console.log("Seed complete.");
  console.log(`Admin login: admin@penielque.travel / ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
