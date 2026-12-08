import Link from "next/link";

import type { Dictionary, Locale } from "@/content/i18n";
import type { FeedItem, FeedSource } from "@/content/types";
import { formatDate } from "@/lib/format";

function sourceLabel(source: FeedSource, copy: Dictionary) {
  return source === "substack"
    ? copy.feed.sourceSubstack
    : copy.feed.sourceLinkedin;
}

export function FeedList({
  items,
  copy,
  mode = "teaser",
  anchorBase,
  locale = "pt",
}: {
  items: readonly FeedItem[];
  copy: Dictionary;
  mode?: "full" | "teaser";
  anchorBase?: string;
  locale?: Locale;
}) {
  if (items.length === 0) {
    return <p className="text-muted-foreground">{copy.feed.empty}</p>;
  }

  const hasExample = items.some((item) => item.example);

  return (
    <div>
      {hasExample ? (
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {copy.feed.exampleNote}
        </p>
      ) : null}
      <ol className={hasExample ? "mt-8 border-t border-border" : "border-t border-border"}>
        {items.map((item, index) => {
          const date = formatDate(item.date, locale);
          const onSite = anchorBase ? `${anchorBase}#${item.id}` : undefined;
          return (
            <li
              key={item.id}
              id={item.id}
              className="piece-enter scroll-mt-24 border-b border-border py-8 sm:py-10"
              style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
            >
              <p className="kicker flex flex-wrap gap-x-4 gap-y-1 text-steel">
                {item.example ? <span>{copy.feed.example}</span> : null}
                <span>{sourceLabel(item.source, copy)}</span>
                <span>{date || copy.common.pending}</span>
              </p>
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="mt-4 aspect-video max-h-56 w-full object-cover" />
              ) : null}
              <h3 className="mt-4 max-w-3xl text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                {onSite && mode === "teaser" ? (
                  <Link
                    href={onSite}
                    className="underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
                  >
                    {item.title}
                  </Link>
                ) : (
                  item.title
                )}
              </h3>
              {mode === "full" && item.body && item.body.length > 0 ? (
                <div className="mt-6 max-w-3xl space-y-4">
                  {item.body.map((block, index) =>
                    block.kind === "h" ? (
                      <h4
                        key={index}
                        className="pt-4 text-lg font-medium tracking-[-0.02em] text-foreground"
                      >
                        {block.text}
                      </h4>
                    ) : (
                      <p
                        key={index}
                        className="text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/90"
                      >
                        {block.text}
                      </p>
                    )
                  )}
                </div>
              ) : item.excerpt ? (
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                  {item.excerpt}
                </p>
              ) : null}
              {item.url ? (
                <p className="mt-5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] tracking-[0.12em] text-signal uppercase underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
                  >
                    {copy.feed.onLinkedIn}
                  </a>
                </p>
              ) : (
                <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-steel uppercase">
                  {copy.feed.urlPending}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
