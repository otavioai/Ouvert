import type { Locale } from "@/content/i18n";
import type { Offer } from "@/content/types";
import offersPt from "@/content/copy/offers.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

export const offers: Record<Locale, readonly Offer[]> = {
  pt: offersPt as readonly Offer[],
  en: en.offers as readonly Offer[],
  es: es.offers as readonly Offer[],
  fr: fr.offers as readonly Offer[],
};
