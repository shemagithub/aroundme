"use client";

import { useEffect, useState } from "react";
import type { Country, TourWithCountry } from "@/data/destinations";
import type { NewsArticle } from "@/data/news";

type ContentPayload = {
  countries: Country[];
  tours: TourWithCountry[];
  news: NewsArticle[];
  settings: Record<string, string>;
};

export function useContent(initial?: Partial<ContentPayload>) {
  const [data, setData] = useState<Partial<ContentPayload>>(initial || {});
  const [loaded, setLoaded] = useState(Boolean(initial?.tours || initial?.countries));

  useEffect(() => {
    if (initial?.tours && initial?.countries) {
      setData(initial);
      setLoaded(true);
      return;
    }

    let cancelled = false;
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancelled && payload) {
          setData(payload);
          setLoaded(true);
        }
      })
      .catch(() => {
        /* keep static fallbacks from callers */
      });

    return () => {
      cancelled = true;
    };
  }, [initial]);

  return { ...data, loaded };
}
