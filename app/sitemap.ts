import type { MetadataRoute } from "next";

import { pages, site } from "@/content/site";
import { locales } from "@/content/i18n";
import { localizeHref } from "@/lib/i18n-path";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${site.url}${localizeHref(page.path, locale)}`,
      lastModified: "2026-12-08",
      changeFrequency: "monthly" as const,
      priority: page.path === "/" ? 1 : 0.6,
    }))
  );
}
