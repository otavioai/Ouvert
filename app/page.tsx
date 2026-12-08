import type { Metadata } from "next";
import { Container } from "@/components/container";
import { SlotMedia } from "@/components/slot-media";
import { HomeMedia } from "@/components/home-media";
import { PracticeSequence } from "@/components/practice-sequence";
import { SectorStage } from "@/components/sector-stage";
import { FeedList } from "@/components/feed-list";
import { TextLink } from "@/components/text-link";
import { briefings } from "@/content/briefings";
import { credentialNotes, credentials } from "@/content/credenciais";
import { cases } from "@/content/casos";
import { estudos } from "@/content/estudos";
import { defaultLocale, fill, getDictionary } from "@/content/i18n";
import { practices, sectors } from "@/content/mapa";
import { book } from "@/content/livro";
import { site } from "@/content/site";
import { visuals } from "@/content/visuals";
import { mergeFeeds, loadSubstackItems } from "@/lib/feeds";

const copy = getDictionary();
const description = fill(copy.meta.description);

export const metadata: Metadata = {
  title: { absolute: copy.meta.titleDefault },
  description,
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/" },
  },
  openGraph: {
    title: copy.meta.titleDefault,
    description,
    url: "/",
    locale: site.ogLocale,
    type: "website",
    siteName: site.legalName,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.meta.titleDefault,
    description,
  },
};

export default async function HomePage() {
  const locale = defaultLocale;
  const dict = getDictionary(locale);
  const posts = briefings[locale];
  const articles = mergeFeeds(estudos[locale], await loadSubstackItems()).slice(
    0,
    3
  );
  const dossier = cases[locale][0];
  const volume = book[locale];

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <SlotMedia
          slot={visuals.homeHero}
          fallback="/visuals/hero-field.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hero-still pointer-events-none object-cover opacity-80"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/90 via-background/55 to-background/25" />
        <div className="instrument-grid pointer-events-none absolute inset-0 opacity-70" />
        <span className="mark top-4 left-4 border-t border-l sm:top-6 sm:left-6" aria-hidden="true" />
        <span className="mark top-4 right-4 border-t border-r sm:top-6 sm:right-6" aria-hidden="true" />
        <span className="mark bottom-4 left-4 border-b border-l sm:bottom-6 sm:left-6" aria-hidden="true" />
        <span className="mark right-4 bottom-4 border-r border-b sm:right-6 sm:bottom-6" aria-hidden="true" />
        <Container className="relative py-16 sm:py-24">
          <p className="kicker flex items-center gap-3 text-signal">
            <span className="live-dot" aria-hidden="true" />
            {dict.home.index}
            <span className="text-foreground/30">/</span>
            {dict.home.offer}
          </p>
          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <h1 className="type-display max-w-full text-[2.6rem] whitespace-pre-line sm:text-6xl lg:text-7xl">
                {dict.home.title.replace(/\s*tempo\.$/, "")}{" "}
                <span className="text-signal">tempo.</span>
              </h1>
              <span className="mt-8 block h-px w-16 bg-signal" aria-hidden="true" />
            </div>
            <div className="border border-border bg-background/80 p-5 backdrop-blur-sm sm:p-6 lg:col-span-4">
              <p className="kicker text-signal">{dict.home.offer}</p>
              <p className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
                {fill(dict.home.lede)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {dict.home.byline}
              </p>
              <div className="mt-8 flex flex-col gap-3">
                <TextLink href="/atuacao" tone="solid">
                  {dict.home.ctaAtuacao}
                </TextLink>
                <TextLink href="/contato">{dict.home.ctaContato}</TextLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="fazemos-heading">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-signal">{dict.home.practiceEyebrow}</p>
          <h2
            id="fazemos-heading"
            className="type-display mt-4 max-w-3xl text-3xl sm:text-5xl"
          >
            {dict.home.practiceTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.home.practiceLede}
          </p>
          <PracticeSequence items={practices[locale]} />
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="setores-heading">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-signal">{dict.home.sectorEyebrow}</p>
          <h2
            id="setores-heading"
            className="type-display mt-4 max-w-3xl text-3xl sm:text-5xl"
          >
            {dict.home.sectorTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.home.sectorLede}
          </p>
          <SectorStage sectors={sectors[locale]} label={dict.home.sectorLabel} />
        </Container>
      </section>

      <HomeMedia />

      <section className="border-b border-border" aria-labelledby="credencial-heading">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-signal">{dict.home.credEyebrow}</p>
          <h2
            id="credencial-heading"
            className="type-display mt-4 max-w-2xl text-3xl sm:text-4xl"
          >
            {dict.home.credTitle}
          </h2>
          <ul className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {credentials[locale].map((item) => (
              <li key={item.id} className="bg-card px-5 py-8 sm:px-6">
                <p className="type-display text-3xl text-signal sm:text-4xl">{item.value}</p>
                <p className="kicker mt-4 text-steel">{item.label}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {credentialNotes[locale].vertical} {credentialNotes[locale].automation}
          </p>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="atuacao-heading">
        <Container className="grid gap-8 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker text-signal">{dict.home.atuacaoEyebrow}</p>
            <h2
              id="atuacao-heading"
              className="type-display mt-4 text-3xl sm:text-4xl"
            >
              {dict.home.atuacaoTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {dict.home.atuacaoLede}
            </p>
            <div className="mt-8">
              <TextLink href="/atuacao">{dict.home.atuacaoLink}</TextLink>
            </div>
          </div>
          <div className="lg:col-span-7 lg:pt-8">
            <p className="text-xl font-medium tracking-[-0.02em] text-signal">
              {site.offerName}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {fill(dict.home.lede)}
            </p>
            <p className="mt-6 font-mono text-[11px] tracking-[0.12em] text-steel uppercase">
              {dict.atuacao.price} {dict.common.pending}
              <span className="px-3 text-border">/</span>
              {dict.atuacao.term} {dict.common.pending}
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="caso-heading">
        <Container className="grid gap-8 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker text-signal">{dict.home.caseEyebrow}</p>
            <h2 id="caso-heading" className="type-display mt-4 text-3xl sm:text-4xl">
              {dict.home.caseTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {dict.home.caseLede}
            </p>
            <div className="mt-8">
              <TextLink href="/casos">{dict.home.caseLink}</TextLink>
            </div>
          </div>
          {dossier ? (
          <article className="border border-border px-5 py-8 sm:px-8 lg:col-span-7">
            <p className="kicker text-steel">{dossier.classification}</p>
            <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em]">
              {dossier.title}
            </h3>
            <dl className="mt-8 divide-y divide-border">
              {dossier.fields.slice(0, 3).map((field) => (
                <div
                  key={field.label}
                  className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6"
                >
                  <dt className="kicker text-steel">{field.label}</dt>
                  <dd className="text-sm leading-relaxed text-foreground">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
          ) : null}
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="estudos-heading">
        <Container className="py-16 sm:py-20">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="kicker text-signal">{dict.home.studyEyebrow}</p>
              <h2
                id="estudos-heading"
                className="type-display mt-4 text-3xl sm:text-4xl"
              >
                {dict.home.studyTitle}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {dict.home.studyLede}
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <TextLink href="/estudos">{dict.home.studyLink}</TextLink>
            </div>
          </div>
          <div className="mt-10">
            <FeedList items={articles} copy={dict} anchorBase="/estudos" />
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="briefing-heading">
        <Container className="py-16 sm:py-20">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="kicker text-signal">{dict.home.briefEyebrow}</p>
              <h2
                id="briefing-heading"
                className="type-display mt-4 text-3xl sm:text-4xl"
              >
                {dict.home.briefTitle}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {dict.home.briefLede}
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <TextLink href="/briefing">{dict.home.briefLink}</TextLink>
            </div>
          </div>
          <div className="mt-10">
            <FeedList items={posts.slice(0, 3)} copy={dict} anchorBase="/briefing" />
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="livro-heading">
        <Container className="grid gap-8 py-16 sm:py-24 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="kicker text-signal">{dict.home.bookEyebrow}</p>
            <p className="mt-6 inline-flex border border-signal px-2 py-1 font-mono text-[11px] tracking-[0.2em] text-signal uppercase">
              {dict.common.comingSoon}
            </p>
            <h2
              id="livro-heading"
              className="type-display mt-6 max-w-3xl text-4xl sm:text-6xl"
            >
              {volume.title}
            </h2>
            <p className="mt-4 text-sm text-muted-foreground">{volume.author}</p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              {dict.home.bookLede}
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <TextLink href="/livro">{dict.home.bookLink}</TextLink>
          </div>
        </Container>
      </section>

      <section aria-labelledby="sobre-heading">
        <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-2">
          <div>
            <p className="kicker text-signal">{dict.home.aboutEyebrow}</p>
            <h2
              id="sobre-heading"
              className="type-display mt-4 text-3xl sm:text-4xl"
            >
              {dict.home.aboutTitle}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              {dict.home.aboutLede}
            </p>
            <div className="mt-8">
              <TextLink href="/sobre">{dict.home.aboutLink}</TextLink>
            </div>
          </div>
          <div className="border-t border-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <p className="kicker text-signal">{dict.home.contactEyebrow}</p>
            <h2 className="type-display mt-4 text-3xl sm:text-4xl">
              {dict.home.contactTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {dict.home.contactLede}
            </p>
            <a
              href={`mailto:${site.email}`}
              className="mt-6 inline-flex text-base break-all underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground sm:text-lg"
            >
              {site.email}
            </a>
            <div className="mt-8">
              <TextLink href="/contato">{dict.home.contactLink}</TextLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
