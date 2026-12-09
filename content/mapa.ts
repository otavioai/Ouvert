import type { Locale } from "@/content/i18n";
import practicesPt from "@/content/copy/practices.json";
import sectorsPt from "@/content/copy/sectors.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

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
  question?: string;
};

export const practices: Record<Locale, readonly Practice[]> = {
  pt: practicesPt as readonly Practice[],
  en: en.practices as readonly Practice[],
  es: es.practices as readonly Practice[],
  fr: fr.practices as readonly Practice[],
};

export const sectors: Record<Locale, readonly Sector[]> = {
  pt: sectorsPt as readonly Sector[],
  en: en.sectors as readonly Sector[],
  es: es.sectors as readonly Sector[],
  fr: fr.sectors as readonly Sector[],
};
