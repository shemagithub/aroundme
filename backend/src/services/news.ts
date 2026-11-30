import { prisma } from "../db";
import { parseBodyParagraphs, slugify } from "../helpers";

export async function listNews() {
  return prisma.newsArticle.findMany({
    orderBy: [{ sortOrder: "asc" }, { date: "desc" }],
  });
}

export async function createNews(body: Record<string, unknown>) {
  const title = String(body.title || "").trim();
  if (!title) throw new Error("Title required");

  const id = String(body.id || "").trim() || slugify(title);
  return prisma.newsArticle.create({
    data: {
      id,
      title,
      excerpt: String(body.excerpt || ""),
      country: String(body.country || "East Africa"),
      date: body.date ? new Date(String(body.date)) : new Date(),
      tag: String(body.tag || "Update"),
      image: String(body.image || "/images/rwanda/hero.jpg"),
      readMinutes: Number(body.readMinutes) || 3,
      relatedTourId: body.relatedTourId ? String(body.relatedTourId) : null,
      body: parseBodyParagraphs(body.body),
      published: body.published !== false,
      sortOrder: Number(body.sortOrder) || 0,
    },
  });
}

export async function updateNews(id: string, body: Record<string, unknown>) {
  return prisma.newsArticle.update({
    where: { id },
    data: {
      title: body.title !== undefined ? String(body.title) : undefined,
      excerpt: body.excerpt !== undefined ? String(body.excerpt) : undefined,
      country: body.country !== undefined ? String(body.country) : undefined,
      date: body.date !== undefined ? new Date(String(body.date)) : undefined,
      tag: body.tag !== undefined ? String(body.tag) : undefined,
      image: body.image !== undefined ? String(body.image) : undefined,
      readMinutes: body.readMinutes !== undefined ? Number(body.readMinutes) : undefined,
      relatedTourId:
        body.relatedTourId !== undefined
          ? body.relatedTourId
            ? String(body.relatedTourId)
            : null
          : undefined,
      body: body.body !== undefined ? parseBodyParagraphs(body.body) : undefined,
      published: body.published !== undefined ? Boolean(body.published) : undefined,
      sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
    },
  });
}

export async function deleteNews(id: string) {
  await prisma.newsArticle.delete({ where: { id } });
  return { ok: true };
}
