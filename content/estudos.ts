import type { Locale } from "@/content/i18n";
import type { FeedItem } from "@/content/types";
import estudosPt from "@/content/copy/estudos.json";

export const estudos: Record<Locale, readonly FeedItem[]> = {
  pt: estudosPt as readonly FeedItem[],
};
