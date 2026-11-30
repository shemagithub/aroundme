export type SocialKey =
  | "socialInstagram"
  | "socialFacebook"
  | "socialX"
  | "socialWhatsapp"
  | "socialYoutube"
  | "socialTiktok"
  | "socialLinkedin";

export type SocialLink = {
  key: SocialKey;
  label: string;
  href: string;
  hint: string;
};

export const SOCIAL_FIELDS: Array<{
  key: SocialKey;
  label: string;
  placeholder: string;
  hint: string;
}> = [
  {
    key: "socialInstagram",
    label: "Instagram",
    placeholder: "https://instagram.com/penielque",
    hint: "Profile URL",
  },
  {
    key: "socialFacebook",
    label: "Facebook",
    placeholder: "https://facebook.com/penielque",
    hint: "Page URL",
  },
  {
    key: "socialX",
    label: "X (Twitter)",
    placeholder: "https://x.com/penielque",
    hint: "Profile URL",
  },
  {
    key: "socialWhatsapp",
    label: "WhatsApp",
    placeholder: "https://wa.me/250788000000",
    hint: "Use wa.me with country code, no +",
  },
  {
    key: "socialYoutube",
    label: "YouTube",
    placeholder: "https://youtube.com/@penielque",
    hint: "Channel URL",
  },
  {
    key: "socialTiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@penielque",
    hint: "Profile URL",
  },
  {
    key: "socialLinkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/company/penielque",
    hint: "Company or personal URL",
  },
];

export const defaultSocialSettings: Record<SocialKey, string> = {
  socialInstagram: "https://instagram.com/penielque",
  socialFacebook: "https://facebook.com/penielque",
  socialX: "https://x.com/penielque",
  socialWhatsapp: "https://wa.me/250788000000",
  socialYoutube: "",
  socialTiktok: "",
  socialLinkedin: "",
};

export function normalizeSocialUrl(value: string, key: SocialKey) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (key === "socialWhatsapp") {
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const digits = trimmed.replace(/[^\d]/g, "");
    return digits ? `https://wa.me/${digits}` : "";
  }

  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function getSocialLinks(
  settings: Record<string, string> = {},
): SocialLink[] {
  return SOCIAL_FIELDS.map((field) => {
    const raw =
      settings[field.key] ??
      defaultSocialSettings[field.key] ??
      "";
    const href = normalizeSocialUrl(raw, field.key);
    return {
      key: field.key,
      label: field.label,
      href,
      hint: field.hint,
    };
  }).filter((item) => Boolean(item.href));
}
