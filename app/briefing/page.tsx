import { Container } from "@/components/container";
import { FeedList } from "@/components/feed-list";
import { PageHeader } from "@/components/page-header";
import { briefings } from "@/content/briefings";
import { defaultLocale, getDictionary } from "@/content/i18n";
import { pageMetadata } from "@/lib/seo";

const copy = getDictionary();

export const metadata = pageMetadata(
  copy,
  "/briefing",
  "titleBriefing",
  "descriptionBriefing"
);

export default function BriefingPage() {
  const dict = getDictionary(defaultLocale);

  return (
    <>
      <PageHeader
        index={dict.briefing.index}
        title={dict.briefing.title}
        lede={dict.briefing.lede}
      />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {dict.feed.curatedNote}
          </p>
          <div className="mt-10">
            <FeedList items={briefings[defaultLocale]} copy={dict} mode="full" />
          </div>
        </Container>
      </section>
    </>
  );
}
