import type { Metadata } from "next";

import { Container } from "@/components/container";
import { TextLink } from "@/components/text-link";
import { getDictionary } from "@/content/i18n";

const copy = getDictionary();

export const metadata: Metadata = {
  title: copy.meta.titleNotFound,
  description: copy.meta.descriptionNotFound,
  robots: { index: false, follow: false },
};

export default function NotFound() {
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
          <TextLink href="/">{copy.common.backHome}</TextLink>
        </div>
      </Container>
    </section>
  );
}
