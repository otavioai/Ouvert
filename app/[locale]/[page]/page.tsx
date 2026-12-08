import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AtuacaoView } from "../../atuacao/page";
import { BriefingView } from "../../briefing/page";
import { CasosView } from "../../casos/page";
import { ContatoView } from "../../contato/page";
import { EstudosView } from "../../estudos/page";
import { LivroView } from "../../livro/page";
import { SobreView } from "../../sobre/page";
import { getDictionary, type Locale } from "@/content/i18n";
import { pageMetadata } from "@/lib/seo";
import { isPrefixedLocale } from "@/lib/i18n-path";

const pages = ["atuacao", "casos", "estudos", "briefing", "livro", "sobre", "contato"] as const;
type PageSlug = (typeof pages)[number];

export const dynamicParams = false;

export function generateStaticParams() {
  return ["en", "es", "fr"].flatMap((locale) => pages.map((page) => ({ locale, page })));
}

function metaFor(locale: Locale, page: PageSlug): Metadata {
  const copy = getDictionary(locale);
  if (page === "atuacao") return pageMetadata(copy, "/atuacao", "titleAtuacao", "descriptionAtuacao", locale);
  if (page === "casos") return pageMetadata(copy, "/casos", "titleCasos", "descriptionCasos", locale);
  if (page === "estudos") return pageMetadata(copy, "/estudos", "titleEstudos", "descriptionEstudos", locale);
  if (page === "briefing") return pageMetadata(copy, "/briefing", "titleBriefing", "descriptionBriefing", locale);
  if (page === "livro") return pageMetadata(copy, "/livro", "titleLivro", "descriptionLivro", locale);
  if (page === "sobre") return pageMetadata(copy, "/sobre", "titleSobre", "descriptionSobre", locale);
  return pageMetadata(copy, "/contato", "titleContato", "descriptionContato", locale);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; page: string }>;
}): Promise<Metadata> {
  const { locale, page } = await params;
  if (!isPrefixedLocale(locale) || !pages.includes(page as PageSlug)) return {};
  return metaFor(locale, page as PageSlug);
}

export default async function LocalePage({
  params,
}: {
  params: Promise<{ locale: string; page: string }>;
}) {
  const { locale, page } = await params;
  if (!isPrefixedLocale(locale) || !pages.includes(page as PageSlug)) notFound();
  if (page === "atuacao") return <AtuacaoView locale={locale} />;
  if (page === "casos") return <CasosView locale={locale} />;
  if (page === "estudos") return <EstudosView locale={locale} />;
  if (page === "briefing") return <BriefingView locale={locale} />;
  if (page === "livro") return <LivroView locale={locale} />;
  if (page === "sobre") return <SobreView locale={locale} />;
  return <ContatoView locale={locale} />;
}
