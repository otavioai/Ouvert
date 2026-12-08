import type { Locale } from "@/content/i18n";
import type { Offer } from "@/content/types";
import offersPt from "@/content/copy/offers.json";

export const offers: Record<Locale, readonly Offer[]> = {
  pt: offersPt as readonly Offer[],
};
