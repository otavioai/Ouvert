import type { MetadataRoute } from "next";

import { pages, site } from "@/content/site";
import { locales } from "@/content/i18n";
import { hrefFor } from "@/lib/routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${site.url}${hrefFor(page.key, locale)}`,
      lastModified: "2026-12-09",
      changeFrequency: "monthly" as const,
      priority: page.key === "home" ? 1 : 0.6,
    }))
  );
}
