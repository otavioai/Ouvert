import type { Locale } from "@/content/i18n";
import type { FeedItem } from "@/content/types";
import briefingsPt from "@/content/copy/briefings.json";

export const briefings: Record<Locale, readonly FeedItem[]> = {
  pt: briefingsPt as readonly FeedItem[],
};
