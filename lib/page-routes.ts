import { getDictionary, type Locale } from "@/content/i18n";
import { allPublications } from "@/content/publications";
import { presentFeed, visibleFeeds } from "@/lib/feed-view";
import { pageMetadata } from "@/lib/seo";
import type { RouteKey } from "@/lib/routes";

export function liveMetadata(key: RouteKey, locale: Locale = "pt") {
  return pageMetadata(getDictionary(locale), key, locale);
}

export function published(locale: Locale) {
  return visibleFeeds(allPublications(), locale);
}

export function hosted(locale: Locale) {
  return allPublications()
    .filter((item) => item.hostFullText && item.status !== "draft" && !item.hidden)
    .map((item) => presentFeed(item, locale));
}
