import { prisma } from "../db";
import { slugify } from "../helpers";

export async function listCountries() {
  return prisma.country.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { tours: true } } },
  });
}

export async function createCountry(body: Record<string, unknown>) {
  const name = String(body.name || "").trim();
  if (!name) throw new Error("Country name required");

  const requestedId = String(body.id || "").trim();
  const id = requestedId || slugify(name);
  if (!id) throw new Error("Could not create a valid country id");

  const existing = await prisma.country.findUnique({ where: { id } });
  if (existing) throw new Error(`Country id "${id}" already exists`);

  const maxSort = await prisma.country.aggregate({ _max: { sortOrder: true } });
  const nextSort =
    body.sortOrder !== undefined && body.sortOrder !== ""
      ? Number(body.sortOrder)
      : (maxSort._max.sortOrder ?? -1) + 1;

  return prisma.country.create({
    data: {
      id,
      name,
      tagline: String(body.tagline || "").trim() || `Discover ${name}`,
      description:
        String(body.description || "").trim() ||
        `Explore guided journeys across ${name} with Peniel-Que Travels.`,
      heroImage: String(body.heroImage || "").trim() || "/images/rwanda/hero.jpg",
      accent: String(body.accent || "").trim() || "#1f4d38",
      sortOrder: Number.isFinite(nextSort) ? nextSort : 0,
      published: body.published !== false,
    },
    include: { _count: { select: { tours: true } } },
  });
}

export async function updateCountry(body: Record<string, unknown>) {
  const id = String(body.id || "").trim();
  if (!id) throw new Error("Country id required");

  return prisma.country.update({
    where: { id },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      tagline: body.tagline !== undefined ? String(body.tagline) : undefined,
      description: body.description !== undefined ? String(body.description) : undefined,
      heroImage: body.heroImage !== undefined ? String(body.heroImage) : undefined,
      accent: body.accent !== undefined ? String(body.accent) : undefined,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      published: body.published !== undefined ? Boolean(body.published) : undefined,
    },
    include: { _count: { select: { tours: true } } },
  });
}

export async function deleteCountry(id: string) {
  const country = await prisma.country.findUnique({
    where: { id },
    include: { _count: { select: { tours: true } } },
  });
  if (!country) throw new Error("Country not found");

  await prisma.country.delete({ where: { id } });
  return {
    ok: true,
    deletedTours: country._count.tours,
  };
}
