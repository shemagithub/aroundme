import { prisma } from "../db";

export async function listMedia() {
  return prisma.mediaAsset.findMany({
    orderBy: [{ category: "asc" }, { label: "asc" }],
  });
}

export async function createMedia(body: Record<string, unknown>) {
  const path = String(body.path || "").trim();
  const label = String(body.label || "").trim();
  if (!path || !label) throw new Error("Path and label required");

  return prisma.mediaAsset.create({
    data: {
      path,
      label,
      category: String(body.category || "general"),
      alt: String(body.alt || label),
    },
  });
}

export async function updateMedia(id: string, body: Record<string, unknown>) {
  return prisma.mediaAsset.update({
    where: { id },
    data: {
      path: body.path !== undefined ? String(body.path) : undefined,
      label: body.label !== undefined ? String(body.label) : undefined,
      category: body.category !== undefined ? String(body.category) : undefined,
      alt: body.alt !== undefined ? String(body.alt) : undefined,
    },
  });
}

export async function deleteMedia(id: string) {
  await prisma.mediaAsset.delete({ where: { id } });
  return { ok: true };
}
