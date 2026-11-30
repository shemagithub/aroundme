"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_LOGO_ON_DARK,
  DEFAULT_LOGO_ON_LIGHT,
  resolveBrandAssets,
  type BrandAssets,
} from "@/lib/brand-assets";

const BrandAssetsContext = createContext<BrandAssets>({
  logoOnDark: DEFAULT_LOGO_ON_DARK,
  logoOnLight: DEFAULT_LOGO_ON_LIGHT,
});

export function BrandAssetsProvider({
  children,
  initial,
}: {
  children: React.ReactNode;
  initial?: Partial<BrandAssets> | null;
}) {
  const [assets, setAssets] = useState<BrandAssets>({
    logoOnDark: initial?.logoOnDark || DEFAULT_LOGO_ON_DARK,
    logoOnLight: initial?.logoOnLight || DEFAULT_LOGO_ON_LIGHT,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.settings) return;
        setAssets(resolveBrandAssets(data.settings as Record<string, string>));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => assets, [assets]);

  return (
    <BrandAssetsContext.Provider value={value}>
      {children}
    </BrandAssetsContext.Provider>
  );
}

export function useBrandAssets() {
  return useContext(BrandAssetsContext);
}
