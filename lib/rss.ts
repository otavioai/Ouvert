import type { FeedItem } from "@/content/types";

function decodeXml(value: string) {
  const withoutCdata = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const withoutTags = withoutCdata.replace(/<[^>]+>/g, " ");
  return withoutTags
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, digits: string) =>
      String.fromCodePoint(Number(digits))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16))
    )
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block: string, name: string) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i");
  const match = block.match(re);
  return match ? decodeXml(match[1]) : "";
}

function toIsoDate(value: string) {
  if (!value) return "";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return "";
  return new Date(parsed).toISOString().slice(0, 10);
}

function excerptOf(value: string) {
  if (value.length <= 280) return value;
  const cut = value.slice(0, 277);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 160 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function parseRssItems(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  const pattern = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  for (const match of xml.matchAll(pattern)) {
    const block = match[1];
    const title = tag(block, "title");
    const url = tag(block, "link") || tag(block, "guid");
    if (!title || !url) continue;
    const rawExcerpt =
      tag(block, "content:encoded") ||
      tag(block, "description") ||
      "";
    items.push({
      id: url,
      title,
      date: toIsoDate(tag(block, "pubDate") || tag(block, "dc:date")),
      excerpt: excerptOf(rawExcerpt),
      url,
      source: "substack",
      example: false,
    });
  }
  return items;
}
