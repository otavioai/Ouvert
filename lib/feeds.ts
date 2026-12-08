import { SUBSTACK_FEED_URL, substackFeedEnabled } from "@/content/feeds";
import type { FeedItem } from "@/content/types";

import { parseRssItems } from "./rss";

export function mergeFeeds(
  curated: readonly FeedItem[],
  extra: readonly FeedItem[]
): FeedItem[] {
  const seen = new Set(
    curated.map((item) => item.url).filter((url) => url.length > 0)
  );
  const appended = extra.filter((item) => item.url.length === 0 || !seen.has(item.url));
  return [...curated, ...appended];
}

/**
 * Build-time only. Empty SUBSTACK_FEED_URL skips the network.
 * A set URL that fails stops the build, so a broken feed is not silent.
 */
export async function loadSubstackItems(
  url: string = SUBSTACK_FEED_URL
): Promise<FeedItem[]> {
  const feedUrl = url.trim();
  if (!substackFeedEnabled(feedUrl)) return [];

  let parsed: URL;
  try {
    parsed = new URL(feedUrl);
  } catch {
    throw new Error("SUBSTACK_FEED_URL não é uma URL válida.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("SUBSTACK_FEED_URL precisa usar http ou https.");
  }

  const response = await fetch(feedUrl, { cache: "force-cache" });
  if (!response.ok) {
    throw new Error(`Substack RSS respondeu ${response.status}.`);
  }
  return parseRssItems(await response.text());
}
