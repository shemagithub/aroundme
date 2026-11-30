import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import SeasonCompass from "@/components/SeasonCompass";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Season Compass",
  description: `Plan East Africa by month with ${brand.name}. Wildlife windows, trek pace, rain mood, permit notes, and grace notes for Rwanda, Uganda, and Tanzania.`,
};

export default function CompassPage() {
  return (
    <PageShell
      wide
      title="Season Compass"
      subtitle="An underrated truth of East Africa travel: the right month changes everything — wildlife, mud, permits, and quiet. Turn the dial before you book."
    >
      <SeasonCompass />
    </PageShell>
  );
}
