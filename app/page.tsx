import { HomeView } from "@/components/site-views";
import { getDictionary } from "@/content/i18n";
import { allPublications } from "@/content/publications";
import { visibleFeeds } from "@/lib/feed-view";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "home", "pt");

export default function Page() {
  return <HomeView locale="pt" items={visibleFeeds(allPublications(), "pt")} />;
}
