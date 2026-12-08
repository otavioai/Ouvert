import type { MetadataRoute } from "next";

import { pages, site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({
    url: page.path === "/" ? `${site.url}/` : `${site.url}${page.path}/`,
    lastModified: "2026-12-01",
    changeFrequency: "monthly",
    priority: page.path === "/" ? 1 : 0.6,
  }));
}
