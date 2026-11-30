import NewsPageClient from "@/components/NewsPageClient";
import { getNewsArticles } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const articles = await getNewsArticles();
  return <NewsPageClient articles={articles} />;
}
