import type { Locale } from "@/content/i18n";
import visualsFile from "@/content/copy/visuals.json";

export type VisualSlot = {
  kind: "image" | "video";
  src: string;
  alt: string;
  altI18n?: Partial<Record<"en" | "es" | "fr", string>>;
};

export function slotAlt(slot: VisualSlot, locale: Locale = "pt") {
  if (locale !== "pt") {
    const translated = slot.altI18n?.[locale]?.trim();
    if (translated) return translated;
  }
  return slot.alt || "";
}

export const visuals = visualsFile as {
  homeHero: VisualSlot;
  contatoHero: VisualSlot;
  casosImage: VisualSlot;
  portrait: VisualSlot;
};

export function slotSrc(slot: VisualSlot, fallback: string) {
  const src = slot.src.trim();
  return src || fallback;
}
