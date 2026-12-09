import type { Metadata } from "next";

import type { Dictionary, Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { hrefFor, type RouteKey } from "@/lib/routes";
import { languageAlternates, ogLocale } from "@/lib/i18n-path";

const keys: Record<Exclude<RouteKey, "home"> | "home", [keyof Dictionary["meta"], keyof Dictionary["meta"]]> = {
  home: ["homeTitle", "homeDescription"],
  practice: ["practiceTitle", "practiceDescription"],
  diagnosis: ["diagnosisTitle", "diagnosisDescription"],
  method: ["methodTitle", "methodDescription"],
  ideas: ["ideasTitle", "ideasDescription"],
  about: ["aboutTitle", "aboutDescription"],
  contact: ["contactTitle", "contactDescription"],
};

export function pageMetadata(copy: Dictionary, key: RouteKey, locale: Locale = "pt"): Metadata {
  const [titleKey, descriptionKey] = keys[key];
  const title = copy.meta[titleKey];
  const description = copy.meta[descriptionKey];
  const canonical = hrefFor(key, locale);

  return {
    title: key === "home" ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(canonical),
    },
    openGraph: {
      title: key === "home" ? title : `${title} · ${site.name}`,
      description,
      url: canonical,
      locale: ogLocale[locale],
      type: "website",
      siteName: site.legalName,
    },
    twitter: {
      card: "summary_large_image",
      title: key === "home" ? title : `${title} · ${site.name}`,
      description,
    },
  };
}
