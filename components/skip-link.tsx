"use client";

import { usePathname } from "next/navigation";

import { getDictionary } from "@/content/i18n";
import { normalizePath } from "@/lib/format";
import { localeFromPath } from "@/lib/i18n-path";

export function SkipLink() {
  const locale = localeFromPath(normalizePath(usePathname() || "/"));
  const copy = getDictionary(locale);
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
    >
      {copy.a11y.skip}
    </a>
  );
}
