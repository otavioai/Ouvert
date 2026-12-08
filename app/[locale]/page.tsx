import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomeView } from "@/components/site-views";
import { getDictionary } from "@/content/i18n";
import { allPublications } from "@/content/publications";
import { visibleFeeds } from "@/lib/feed-view";
import { isPrefixedLocale } from "@/lib/i18n-path";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "es" }, { locale: "fr" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixedLocale(locale)) return {};
  return pageMetadata(getDictionary(locale), "home", locale);
}

export default async function LocaleHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPrefixedLocale(locale)) notFound();
  return <HomeView locale={locale} items={visibleFeeds(allPublications(), locale)} />;
}
