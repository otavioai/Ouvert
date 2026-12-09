import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RedirectNotice } from "@/components/redirect-notice";
import { DiagnosisView } from "@/components/diagnosis-view";
import { AboutView, ContactView, IdeasView, MethodView, PracticeView } from "@/components/site-views";
import { getDictionary, isLocale, type Locale } from "@/content/i18n";
import { allPublications } from "@/content/publications";
import { visibleFeeds } from "@/lib/feed-view";
import { isPrefixedLocale } from "@/lib/i18n-path";
import { hrefFor, routeKeyFromPath, type RouteKey } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";

const legacy = ["atuacao", "casos", "estudos", "briefing", "livro", "sobre", "contato"];
const live: RouteKey[] = ["practice", "diagnosis", "method", "ideas", "about", "contact"];

export const dynamicParams = false;

export function generateStaticParams() {
  return (["en", "es", "fr"] as const).flatMap((locale) => {
    const slugs = new Set<string>(legacy);
    for (const key of live) {
      const slug = hrefFor(key, locale).split("/").filter(Boolean)[1];
      if (slug) slugs.add(slug);
    }
    return [...slugs].map((page) => ({ locale, page }));
  });
}

function targetOf(locale: Locale, page: string) {
  const key = routeKeyFromPath(`/${locale}/${page}`);
  if (!key) return null;
  return { key, href: hrefFor(key, locale) };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; page: string }>;
}): Promise<Metadata> {
  const { locale, page } = await params;
  if (!isPrefixedLocale(locale)) return {};
  const target = targetOf(locale, page);
  if (!target) return {};
  const here = `/${locale}/${page}/`;
  if (here !== target.href) {
    return { robots: { index: false, follow: true }, alternates: { canonical: target.href } };
  }
  if (target.key === "home") return pageMetadata(getDictionary(locale), "home", locale);
  return pageMetadata(getDictionary(locale), target.key, locale);
}

export default async function LocalePage({
  params,
}: {
  params: Promise<{ locale: string; page: string }>;
}) {
  const { locale, page } = await params;
  if (!isPrefixedLocale(locale) || !isLocale(locale)) notFound();
  const target = targetOf(locale, page);
  if (!target) notFound();
  const here = `/${locale}/${page}/`;
  if (here !== target.href || target.key === "home") return <RedirectNotice to={target.href} />;
  if (target.key === "practice") return <PracticeView locale={locale} />;
  if (target.key === "diagnosis") return <DiagnosisView locale={locale} />;
  if (target.key === "method") return <MethodView locale={locale} />;
  if (target.key === "ideas") return <IdeasView locale={locale} items={visibleFeeds(allPublications(), locale)} />;
  if (target.key === "about") return <AboutView locale={locale} />;
  return <ContactView locale={locale} />;
}
