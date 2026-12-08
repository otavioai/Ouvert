import type { Metadata } from "next";

import { fill, type Dictionary, type Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { languageAlternates, localizeHref, ogLocale } from "@/lib/i18n-path";

type PageKey =
  | "titleAtuacao"
  | "titleCasos"
  | "titleEstudos"
  | "titleBriefing"
  | "titleLivro"
  | "titleSobre"
  | "titleContato";

type DescriptionKey =
  | "descriptionAtuacao"
  | "descriptionCasos"
  | "descriptionEstudos"
  | "descriptionBriefing"
  | "descriptionLivro"
  | "descriptionSobre"
  | "descriptionContato";

export function pageMetadata(
  copy: Dictionary,
  path: `/${string}`,
  titleKey: PageKey,
  descriptionKey: DescriptionKey,
  locale: Locale = "pt"
): Metadata {
  const title = copy.meta[titleKey];
  const description = fill(copy.meta[descriptionKey]);
  const canonical = localizeHref(path, locale);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(path),
    },
    openGraph: {
      title: `${title} · ${site.name}`,
      description,
      url: canonical,
      locale: ogLocale[locale],
      type: "website",
      siteName: site.legalName,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${site.name}`,
      description,
    },
  };
}
