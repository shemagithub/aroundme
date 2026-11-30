import {
  Facebook,
  Instagram,
  Linkedin,
  MessageCircle,
  Music2,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import type { SocialKey, SocialLink } from "@/lib/social";

const ICONS: Record<SocialKey, LucideIcon> = {
  socialInstagram: Instagram,
  socialFacebook: Facebook,
  socialX: Twitter,
  socialWhatsapp: MessageCircle,
  socialYoutube: Youtube,
  socialTiktok: Music2,
  socialLinkedin: Linkedin,
};

type SocialLinksProps = {
  links: SocialLink[];
  variant?: "dark" | "light" | "admin";
  className?: string;
};

export default function SocialLinks({
  links,
  variant = "dark",
  className = "",
}: SocialLinksProps) {
  if (!links.length) return null;

  const styles = {
    dark: "border-white/15 bg-white/5 text-white/75 hover:border-[#d4b483]/50 hover:text-[#d4b483]",
    light:
      "border-[#14261c]/12 bg-white text-[#0b1a12]/70 hover:border-[#d4b483] hover:text-[#5c4a28]",
    admin:
      "border-[#14261c]/12 bg-[#f8f5ef] text-[#0b1a12]/70 hover:border-[#d4b483] hover:text-[#0b1a12]",
  }[variant];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((link) => {
        const Icon = ICONS[link.key];
        return (
          <a
            key={link.key}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.label}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${styles}`}
          >
            <Icon size={16} />
          </a>
        );
      })}
    </div>
  );
}
