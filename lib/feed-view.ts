import type { Locale } from "@/content/i18n";
import type { FeedItem } from "@/content/types";

export function presentFeed(item: FeedItem, locale: Locale): FeedItem {
  if (item.hidden) return item;
  if (locale === "pt" || item.pendingLocales?.includes(locale)) return item;
  const translated = item.i18n?.[locale];
  return {
    ...item,
    title: translated?.title?.trim() || item.title,
    excerpt: translated?.excerpt?.trim() || item.excerpt,
    lead: translated?.lead?.trim() || translated?.excerpt?.trim() || item.lead || item.excerpt,
    body: translated?.body && translated.body.length > 0 ? translated.body : item.body,
  };
}

export function isPublished(item: FeedItem) {
  return !item.hidden && item.status !== "draft";
}

export function visibleFeeds(items: readonly FeedItem[], locale: Locale) {
  return items.filter(isPublished).map((item) => presentFeed(item, locale));
}
