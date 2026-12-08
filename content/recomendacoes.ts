import type { Locale } from "@/content/i18n";
import recommendationsPt from "@/content/copy/recommendations.json";

export type Recommendation = {
  name: string;
  url: string;
  quote: string;
};

export const recommendations: Record<Locale, readonly Recommendation[]> = {
  pt: recommendationsPt as readonly Recommendation[],
};
