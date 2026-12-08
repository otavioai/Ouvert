import type { Locale } from "@/content/i18n";
import type { FeedItem } from "@/content/types";
import estudosPt from "@/content/copy/estudos.json";

const items = estudosPt as readonly FeedItem[];

export const estudos: Record<Locale, readonly FeedItem[]> = {
  pt: items,
  en: items,
  es: items,
  fr: items,
};
