import { briefings } from "@/content/briefings";
import { estudos } from "@/content/estudos";
import type { FeedItem } from "@/content/types";

export function allPublications(): FeedItem[] {
  return [...estudos.pt, ...briefings.pt];
}

export function publicationById(id: string) {
  return allPublications().find((item) => item.id === id);
}
