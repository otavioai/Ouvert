import type { Locale } from "@/content/i18n";
import type { CaseStudy } from "@/content/types";
import casesPt from "@/content/copy/cases.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

export const cases: Record<Locale, readonly CaseStudy[]> = {
  pt: casesPt as readonly CaseStudy[],
  en: en.cases as readonly CaseStudy[],
  es: es.cases as readonly CaseStudy[],
  fr: fr.cases as readonly CaseStudy[],
};
