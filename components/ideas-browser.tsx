"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import type { Dictionary, Locale } from "@/content/i18n";
import type { FeedFormat, FeedItem, FeedTheme } from "@/content/types";
import { formatDate } from "@/lib/format";
import { hrefFor } from "@/lib/routes";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const themes: FeedTheme[] = ["estrategia", "ia", "financas", "governanca", "setores"];
const pageSize = 9;

export function IdeasBrowser({
  items,
  copy,
  locale,
  limit,
  linkLabel,
}: {
  items: readonly FeedItem[];
  copy: Dictionary;
  locale: Locale;
  limit?: number;
  linkLabel?: string;
}) {
  const [format, setFormat] = useState<FeedFormat | "all">("all");
  const [theme, setTheme] = useState<FeedTheme | "all">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(locale);
    return items.filter((item) => {
      if (format !== "all" && item.format !== format) return false;
      if (theme !== "all" && item.theme !== theme) return false;
      if (!needle) return true;
      const themeLabel = item.theme ? copy.themes[item.theme] : "";
      const hay = `${item.title} ${item.lead || item.excerpt} ${themeLabel}`.toLocaleLowerCase(locale);
      return hay.includes(needle);
    });
  }, [items, format, theme, query, copy, locale]);

  const shown = limit ? filtered.slice(0, limit) : filtered;
  const pages = Math.max(1, Math.ceil(shown.length / (limit ? shown.length || 1 : pageSize)));
  const slice = limit ? shown : shown.slice(page * pageSize, page * pageSize + pageSize);

  function chooseFormat(next: FeedFormat | "all") {
    setFormat(next);
    setPage(0);
  }

  function chooseTheme(next: FeedTheme | "all") {
    setTheme(next);
    setPage(0);
  }

  return (
    <div>
      {limit ? null : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.ideasUi.all}>
            <Filter on={format === "all"} onClick={() => chooseFormat("all")}>
              {copy.ideasUi.all}
            </Filter>
            <Filter on={format === "artigo"} onClick={() => chooseFormat("artigo")}>
              {copy.ideasUi.articles}
            </Filter>
            <Filter on={format === "post"} onClick={() => chooseFormat("post")}>
              {copy.ideasUi.posts}
            </Filter>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.themes.estrategia}>
            {themes.map((item) => (
              <Filter key={item} on={theme === item} onClick={() => chooseTheme(theme === item ? "all" : item)}>
                {copy.themes[item]}
              </Filter>
            ))}
          </div>
          <label className="block max-w-md">
            <span className="kicker text-steel">{copy.ideasUi.search}</span>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
              type="search"
              aria-label={copy.ideasUi.searchLabel}
              className="mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none focus:border-foreground"
            />
          </label>
        </div>
      )}

      {slice.length === 0 ? (
        <p className="mt-10 text-muted-foreground">{copy.ideasUi.empty}</p>
      ) : (
        <ul className={cn("grid gap-px bg-border", limit ? "mt-0" : "mt-10")}>
          {slice.map((item) => (
            <li key={item.id} className="bg-background">
              <article className="grid gap-4 py-8 sm:grid-cols-12">
                <p className="font-mono text-[11px] tracking-[0.14em] text-steel uppercase sm:col-span-3">
                  <span>{item.format === "artigo" ? copy.formats.artigo : copy.formats.post}</span>
                  {item.date ? (
                    <>
                      <span aria-hidden="true"> · </span>
                      <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
                    </>
                  ) : null}
                </p>
                <div className="sm:col-span-9">
                  <h2 className="text-xl leading-snug text-foreground sm:text-2xl">{item.title}</h2>
                  {summaryOf(item) ? (
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{summaryOf(item)}</p>
                  ) : null}
                  <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                    {item.theme ? (
                      <span className="font-mono text-[11px] tracking-[0.14em] text-steel uppercase">
                        {copy.themes[item.theme]}
                      </span>
                    ) : null}
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track("linkedin_click", { id: item.id, format: item.format || "post" })}
                        className="inline-flex min-h-11 items-center font-mono text-[11px] tracking-[0.14em] text-signal uppercase underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
                      >
                        {linkLabel || (item.format === "artigo" ? copy.ideasUi.readArticle : copy.ideasUi.openPost)}
                      </a>
                    ) : null}
                    {item.hostFullText ? (
                      <Link
                        href={`${hrefFor("ideas", locale)}${item.id}/`}
                        className="inline-flex min-h-11 items-center font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase underline decoration-foreground/25 underline-offset-4 hover:text-foreground"
                      >
                        {copy.ideasUi.context}
                      </Link>
                    ) : null}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {limit || pages < 2 ? null : (
        <nav className="mt-8 flex items-center gap-4" aria-label={copy.ideasUi.page}>
          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage((value) => Math.max(0, value - 1))}
            className="min-h-11 px-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase disabled:opacity-40"
          >
            {copy.ideasUi.previous}
          </button>
          <p className="font-mono text-[11px] tracking-[0.14em] text-steel uppercase">
            {copy.ideasUi.page} {page + 1} / {pages}
          </p>
          <button
            type="button"
            disabled={page + 1 >= pages}
            onClick={() => setPage((value) => value + 1)}
            className="min-h-11 px-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase disabled:opacity-40"
          >
            {copy.ideasUi.next}
          </button>
        </nav>
      )}
    </div>
  );
}

function summaryOf(item: FeedItem) {
  const lead = (item.lead || item.excerpt || "").trim();
  const title = item.title.trim();
  if (!lead) return "";
  const norm = (value: string) => value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const a = norm(lead);
  const b = norm(title);
  if (!a || a === b || a.startsWith(b)) return "";
  return lead;
}

function Filter({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "min-h-11 border px-3 font-mono text-[11px] tracking-[0.14em] uppercase",
        on ? "border-signal text-signal" : "border-border text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
