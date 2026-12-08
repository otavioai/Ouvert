import type { Locale } from "@/content/i18n";
import practicesPt from "@/content/copy/practices.json";
import sectorsPt from "@/content/copy/sectors.json";

export type Practice = {
  id: string;
  index: string;
  title: string;
  text: string;
  image: string;
};

export type Sector = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  text: string;
  points: readonly string[];
};

export const practices: Record<Locale, readonly Practice[]> = {
  pt: practicesPt as readonly Practice[],
};
export const sectors: Record<Locale, readonly Sector[]> = {
  pt: sectorsPt as readonly Sector[],
};
