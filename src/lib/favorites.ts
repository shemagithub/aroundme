"use client";

const STORAGE_KEY = "penielque-favorites";
const LEGACY_STORAGE_KEY = "aroundme-favorites";
export const FAVORITES_EVENT = "penielque:favorites";

function migrateFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const current = window.localStorage.getItem(STORAGE_KEY);
    if (current) {
      const parsed = JSON.parse(current) as unknown;
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
    }

    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacy) return [];
    const parsed = JSON.parse(legacy) as unknown;
    const ids = Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "string")
      : [];
    if (ids.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    return ids;
  } catch {
    return [];
  }
}

export function readFavorites(): string[] {
  return migrateFavorites();
}

export function writeFavorites(ids: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent(FAVORITES_EVENT, { detail: ids }));
}

export function toggleFavoriteId(id: string): string[] {
  const current = readFavorites();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeFavorites(next);
  return next;
}
