"use client";

import { usePathname } from "next/navigation";

import { Container } from "@/components/container";
import { TextLink } from "@/components/text-link";
import { getDictionary } from "@/content/i18n";
import { normalizePath } from "@/lib/format";
import { localeFromPath } from "@/lib/i18n-path";
import { hrefFor } from "@/lib/routes";

export function NotFoundView() {
  const locale = localeFromPath(normalizePath(usePathname() || "/"));
  const copy = getDictionary(locale);

  return (
    <section className="border-b border-border">
      <Container className="py-20 sm:py-28">
        <p className="kicker text-steel">404</p>
        <h1 className="type-display mt-6 max-w-3xl text-4xl sm:text-6xl">
          {copy.notFound.title}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
          {copy.notFound.lede}
        </p>
        <div className="mt-10">
          <TextLink href={hrefFor("home", locale)}>{copy.common.backHome}</TextLink>
        </div>
      </Container>
    </section>
  );
}
