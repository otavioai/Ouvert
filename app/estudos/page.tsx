import { Container } from "@/components/container";
import { FeedList } from "@/components/feed-list";
import { PageHeader } from "@/components/page-header";
import { estudos } from "@/content/estudos";
import { substackFeedEnabled } from "@/content/feeds";
import { defaultLocale, getDictionary } from "@/content/i18n";
import { mergeFeeds, loadSubstackItems } from "@/lib/feeds";
import { pageMetadata } from "@/lib/seo";

const copy = getDictionary();

export const metadata = pageMetadata(
  copy,
  "/estudos",
  "titleEstudos",
  "descriptionEstudos"
);

export default async function EstudosPage() {
  const dict = getDictionary(defaultLocale);
  const enabled = substackFeedEnabled();
  const items = mergeFeeds(estudos[defaultLocale], await loadSubstackItems());

  return (
    <>
      <PageHeader
        index={dict.estudos.index}
        title={dict.estudos.title}
        lede={dict.estudos.lede}
      />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {dict.feed.curatedNote}
          </p>
          <p className="mt-3 max-w-2xl font-mono text-[11px] tracking-[0.08em] text-steel uppercase">
            {enabled ? dict.feed.substackOn : dict.feed.substackOff}
          </p>
          <div className="mt-10">
            <FeedList items={items} copy={dict} mode="full" />
          </div>
        </Container>
      </section>
    </>
  );
}
