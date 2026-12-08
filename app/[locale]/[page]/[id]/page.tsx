import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RedirectNotice } from "@/components/redirect-notice";
import { IdeaContextView } from "@/components/site-views";
import { getDictionary, isLocale } from "@/content/i18n";
import { isPrefixedLocale } from "@/lib/i18n-path";
import { hosted } from "@/lib/page-routes";
import { hrefFor } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return (["en", "es", "fr"] as const).flatMap((locale) => {
    const slug = hrefFor("ideas", locale).split("/").filter(Boolean)[1];
    const items = hosted(locale);
    if (!items.length) return [{ locale, page: slug, id: "_vazio" }];
    return items.map((item) => ({ locale, page: slug, id: item.id }));
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; page: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isPrefixedLocale(locale)) return {};
  if (id === "_vazio") return { robots: { index: false, follow: true } };
  const item = hosted(locale).find((entry) => entry.id === id);
  if (!item) return {};
  return {
    title: item.title,
    description: item.lead || item.excerpt || getDictionary(locale).meta.ideasDescription,
    alternates: { canonical: `${hrefFor("ideas", locale)}${id}/` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; page: string; id: string }>;
}) {
  const { locale, page, id } = await params;
  if (!isPrefixedLocale(locale) || !isLocale(locale)) notFound();
  const slug = hrefFor("ideas", locale).split("/").filter(Boolean)[1];
  if (page !== slug) notFound();
  if (id === "_vazio") return <RedirectNotice to={hrefFor("ideas", locale)} />;
  const item = hosted(locale).find((entry) => entry.id === id);
  if (!item) notFound();
  return <IdeaContextView locale={locale} item={item} />;
}
