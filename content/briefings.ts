import type { Locale } from "@/content/i18n";
import type { FeedItem } from "@/content/types";
import briefingsPt from "@/content/copy/briefings.json";

const items = briefingsPt as readonly FeedItem[];

export const briefings: Record<Locale, readonly FeedItem[]> = {
  pt: items,
  en: items,
  es: items,
  fr: items,
};
