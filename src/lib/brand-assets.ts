export const DEFAULT_LOGO_ON_DARK = "/images/brand/logo-mark-on-dark.png";
export const DEFAULT_LOGO_ON_LIGHT = "/images/brand/logo-mark.png";

export type BrandAssets = {
  logoOnDark: string;
  logoOnLight: string;
};

export function resolveBrandAssets(
  settings?: Record<string, string> | null,
): BrandAssets {
  const logoOnDark =
    String(settings?.logoOnDark || "").trim() || DEFAULT_LOGO_ON_DARK;
  const logoOnLight =
    String(settings?.logoOnLight || "").trim() || DEFAULT_LOGO_ON_LIGHT;
  return { logoOnDark, logoOnLight };
}

export const defaultBrandAssetSettings = {
  logoOnDark: DEFAULT_LOGO_ON_DARK,
  logoOnLight: DEFAULT_LOGO_ON_LIGHT,
} as const;
