import visualsFile from "@/content/copy/visuals.json";

export type VisualSlot = {
  kind: "image" | "video";
  src: string;
  alt: string;
};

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
