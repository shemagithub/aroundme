import ContactPageClient from "@/components/ContactPageClient";
import { brand } from "@/lib/brand";
import { getCountries, getSettings } from "@/lib/content";
import { getSocialLinks } from "@/lib/social";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [settings, countries] = await Promise.all([getSettings(), getCountries()]);
  const social = getSocialLinks(settings);

  return (
    <ContactPageClient
      settings={{
        siteName: settings.siteName || brand.name,
        shortName: brand.shortName,
        email: settings.email || brand.email,
        phone: settings.phone || brand.phone,
        desks: settings.desks || brand.desks,
      }}
      social={social}
      destinations={countries.map((c) => c.name)}
    />
  );
}
