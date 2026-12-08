import type { Metadata } from "next";

import { fill, type Dictionary } from "@/content/i18n";
import { site } from "@/content/site";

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
  descriptionKey: DescriptionKey
): Metadata {
  const title = copy.meta[titleKey];
  const description = fill(copy.meta[descriptionKey]);
  const canonical = path.endsWith("/") ? path : `${path}/`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { "pt-BR": canonical },
    },
    openGraph: {
      title: `${title} · ${site.name}`,
      description,
      url: canonical,
      locale: site.ogLocale,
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
