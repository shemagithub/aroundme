import { prisma } from "../db";

export async function getSettingsMap() {
  const rows = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function saveSettings(body: Record<string, string>) {
  const entries = Object.entries(body).filter(
    ([key, value]) => typeof key === "string" && typeof value === "string",
  );

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  );

  return { ok: true };
}
