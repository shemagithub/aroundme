import { prisma } from "../db";
import { parseHighlights, slugify } from "../helpers";

export async function listTours() {
  return prisma.tour.findMany({
    orderBy: [{ countryId: "asc" }, { sortOrder: "asc" }],
    include: { country: { select: { name: true } } },
  });
}

export async function createTour(body: Record<string, unknown>) {
  const name = String(body.name || "").trim();
  const countryId = String(body.countryId || "").trim();
  if (!name || !countryId) {
    throw new Error("Name and country required");
  }

  const id = String(body.id || "").trim() || `${countryId}-${slugify(name)}`;
  return prisma.tour.create({
    data: {
      id,
      countryId,
      name,
      location: String(body.location || ""),
      image: String(body.image || "/images/rwanda/hero.jpg"),
      tag: String(body.tag || "Tour"),
      priceFrom: Number(body.priceFrom) || 0,
      duration: String(body.duration || ""),
      rating: Number(body.rating) || 4.5,
      reviews: Number(body.reviews) || 0,
      difficulty: String(body.difficulty || "Moderate"),
      bestSeason: String(body.bestSeason || ""),
      groupSize: String(body.groupSize || ""),
      highlights: parseHighlights(body.highlights),
      summary: String(body.summary || ""),
      sortOrder: Number(body.sortOrder) || 0,
      published: body.published !== false,
    },
  });
}

export async function updateTour(id: string, body: Record<string, unknown>) {
  return prisma.tour.update({
    where: { id },
    data: {
      countryId: body.countryId !== undefined ? String(body.countryId) : undefined,
      name: body.name !== undefined ? String(body.name) : undefined,
      location: body.location !== undefined ? String(body.location) : undefined,
      image: body.image !== undefined ? String(body.image) : undefined,
      tag: body.tag !== undefined ? String(body.tag) : undefined,
      priceFrom: body.priceFrom !== undefined ? Number(body.priceFrom) : undefined,
      duration: body.duration !== undefined ? String(body.duration) : undefined,
      rating: body.rating !== undefined ? Number(body.rating) : undefined,
      reviews: body.reviews !== undefined ? Number(body.reviews) : undefined,
      difficulty: body.difficulty !== undefined ? String(body.difficulty) : undefined,
      bestSeason: body.bestSeason !== undefined ? String(body.bestSeason) : undefined,
      groupSize: body.groupSize !== undefined ? String(body.groupSize) : undefined,
      highlights: body.highlights !== undefined ? parseHighlights(body.highlights) : undefined,
      summary: body.summary !== undefined ? String(body.summary) : undefined,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      published: body.published !== undefined ? Boolean(body.published) : undefined,
    },
  });
}

export async function deleteTour(id: string) {
  await prisma.tour.delete({ where: { id } });
  return { ok: true };
}
