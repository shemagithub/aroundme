import FavoritesPageClient from "@/components/FavoritesPageClient";
import { getAllTours } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const tours = await getAllTours();
  return <FavoritesPageClient tours={tours} />;
}
