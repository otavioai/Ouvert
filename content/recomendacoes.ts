import type { Locale } from "@/content/i18n";
import recommendationsPt from "@/content/copy/recommendations.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

export type Recommendation = {
  name: string;
  url: string;
  quote: string;
};

export const recommendations: Record<Locale, readonly Recommendation[]> = {
  pt: recommendationsPt as readonly Recommendation[],
  en: en.recommendations as readonly Recommendation[],
  es: es.recommendations as readonly Recommendation[],
  fr: fr.recommendations as readonly Recommendation[],
};
