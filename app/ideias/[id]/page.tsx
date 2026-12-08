import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RedirectNotice } from "@/components/redirect-notice";
import { IdeaContextView } from "@/components/site-views";
import { getDictionary } from "@/content/i18n";
import { hosted } from "@/lib/page-routes";
import { hrefFor } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  const items = hosted("pt");
  if (!items.length) return [{ id: "_vazio" }];
  return items.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (id === "_vazio") return { robots: { index: false, follow: true } };
  const item = hosted("pt").find((entry) => entry.id === id);
  if (!item) return {};
  const copy = getDictionary("pt");
  return {
    title: item.title,
    description: item.lead || item.excerpt || copy.meta.ideasDescription,
    alternates: { canonical: `/ideias/${id}/` },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "_vazio") return <RedirectNotice to={hrefFor("ideas", "pt")} />;
  const item = hosted("pt").find((entry) => entry.id === id);
  if (!item) notFound();
  return <IdeaContextView locale="pt" item={item} />;
}
