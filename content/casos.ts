import type { Locale } from "@/content/i18n";
import type { CaseStudy } from "@/content/types";
import casesPt from "@/content/copy/cases.json";

export const cases: Record<Locale, readonly CaseStudy[]> = {
  pt: casesPt as readonly CaseStudy[],
};
