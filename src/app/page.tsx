import ExploreExperience from "@/components/ExploreExperience";
import { getCountries } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const countries = await getCountries();
  return <ExploreExperience countries={countries} />;
}
