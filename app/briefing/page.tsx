import { Container } from "@/components/container";
import { FeedList } from "@/components/feed-list";
import { PageHeader } from "@/components/page-header";
import { briefings } from "@/content/briefings";
import { getDictionary, type Locale } from "@/content/i18n";
import { visibleFeeds } from "@/lib/feed-view";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "/briefing", "titleBriefing", "descriptionBriefing", "pt");

export default function Page() {
  return <BriefingView locale="pt" />;
}

export function BriefingView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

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
            <FeedList items={visibleFeeds(briefings[locale], locale)} copy={dict} locale={locale} mode="full" />
          </div>
        </Container>
      </section>
    </>
  );
}
