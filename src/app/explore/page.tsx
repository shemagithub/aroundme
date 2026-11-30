import { Suspense } from "react";
import ExplorePageClient from "@/components/ExplorePageClient";
import PageShell from "@/components/PageShell";
import { getAllTours, getCountries } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const [countries, tours] = await Promise.all([getCountries(), getAllTours()]);
  return (
    <Suspense
      fallback={
        <PageShell title="Explore" subtitle="Loading tours…">
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-white/5" />
        </PageShell>
      }
    >
      <ExplorePageClient countries={countries} tours={tours} />
    </Suspense>
  );
}
