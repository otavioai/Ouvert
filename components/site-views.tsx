import Link from "next/link";

import { ContactForm } from "@/components/contact-form";
import { SectorStage } from "@/components/sector-stage";
import { Container } from "@/components/container";
import { IdeasBrowser } from "@/components/ideas-browser";
import { PageHeader } from "@/components/page-header";
import { ReferenceStrip } from "@/components/reference-strip";
import { TextLink } from "@/components/text-link";
import { credentialNotes, credentials } from "@/content/credenciais";
import { sectors } from "@/content/mapa";
import { getDictionary, type Locale } from "@/content/i18n";
import { site } from "@/content/site";
import type { FeedItem } from "@/content/types";
import { slotAlt, visuals } from "@/content/visuals";
import { formatDate } from "@/lib/format";
import { hrefFor } from "@/lib/routes";
import { isShown } from "@/lib/shown";

export function HomeView({ locale, items }: { locale: Locale; items: readonly FeedItem[] }) {
  const copy = getDictionary(locale);
  const recent = [...items].sort(byDate).slice(0, 4);
  return (
    <>
      <header className="instrument-grid border-b border-border">
        <Container className="py-16 sm:py-24 lg:py-28">
          <p className="kicker text-signal">{copy.home.eyebrow}</p>
          <h1 className="type-display mt-6 max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">{copy.home.title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{copy.home.lede}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <TextLink href={hrefFor("contact", locale)} tone="solid">
              {copy.home.ctaPrimary}
            </TextLink>
            <TextLink href={hrefFor("method", locale)}>{copy.home.ctaSecondary}</TextLink>
          </div>
        </Container>
      </header>
      <section className="border-b border-border bg-card">
        <Container className="py-6">
          <p className="max-w-3xl text-sm leading-relaxed text-foreground sm:text-base">{copy.home.support}</p>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.home.challengeTitle}</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.home.challengeLede}</p>
          <ol className="mt-12 grid gap-8 lg:grid-cols-3">
            {copy.home.situations.map((item) => (
              <li key={item.title}>
                <h3 className="text-lg text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.home.doesTitle}</h2>
          <ol className="mt-12 grid gap-10">
            {copy.home.does.map((item, index) => (
              <li key={item.title} className="grid gap-3 border-t border-border pt-6 sm:grid-cols-12">
                <p className="font-mono text-[11px] tracking-[0.16em] text-signal sm:col-span-2">0{index + 1}</p>
                <div className="sm:col-span-10">
                  <h3 className="text-xl text-foreground">{item.title}</h3>
                  <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <TextLink href={hrefFor("practice", locale)}>{copy.home.doesCta}</TextLink>
          </div>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.home.pathTitle}</h2>
          <ol className="mt-10 flex flex-wrap gap-x-4 gap-y-3">
            {copy.home.pathSteps.map((step, index) => (
              <li key={step} className="flex items-center gap-4">
                <span className="font-mono text-[12px] tracking-[0.14em] text-foreground uppercase">{step}</span>
                {index < copy.home.pathSteps.length - 1 ? (
                  <span aria-hidden="true" className="text-steel">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.home.pathLede}</p>
          <DiagnosisOffer locale={locale} variant="short" />
        </Container>
      </section>
      <SectorBlock locale={locale} />
      <ReferenceStrip locale={locale} />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.home.ideasTitle}</h2>
          <div className="mt-10">
            <IdeasBrowser items={recent} copy={copy} locale={locale} limit={4} />
          </div>
          <div className="mt-8">
            <TextLink href={hrefFor("ideas", locale)}>{copy.home.ideasCta}</TextLink>
          </div>
        </Container>
      </section>
      <section>
        <Container className="py-16 sm:py-24">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.home.closeTitle}</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.home.closeLede}</p>
          <div className="mt-10">
            <TextLink href={hrefFor("contact", locale)} tone="solid">
              {copy.home.closeCta}
            </TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}

export function PracticeView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  return (
    <>
      <PageHeader index={copy.practice.index} title={copy.practice.title} lede={copy.practice.lede} />
      <section className="border-b border-border">
        <Container className="grid gap-12 py-16">
          {copy.practice.fronts.map((front, index) => (
            <article key={front.title} className="grid gap-3 border-t border-border pt-8 sm:grid-cols-12">
              <p className="font-mono text-[11px] tracking-[0.16em] text-signal sm:col-span-2">0{index + 1}</p>
              <div className="sm:col-span-10">
                <h2 className="text-2xl text-foreground">{front.title}</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{front.text}</p>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/80">{front.delivers}</p>
              </div>
            </article>
          ))}
        </Container>
      </section>
      <SectorBlock locale={locale} />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{copy.practice.entryTitle}</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.practice.entryLede}</p>
          <ul className="mt-8 grid max-w-2xl gap-3">
            {copy.practice.entryIncludes.map((item) => (
              <li key={item} className="border-t border-border pt-3 text-base leading-relaxed text-foreground">
                {item}
              </li>
            ))}
          </ul>
          <DiagnosisOffer locale={locale} variant="short" />
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.practice.portfolioTitle}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.practice.portfolioLede}</p>
        </Container>
      </section>
      <section>
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-4xl">{copy.practice.sequenceTitle}</h2>
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {copy.practice.sequence.map((item, index) => (
              <article key={item.title}>
                <p className="font-mono text-[11px] tracking-[0.16em] text-signal uppercase">0{index + 1}</p>
                <h3 className="mt-3 text-xl text-foreground">{item.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-foreground">{copy.practice.sequenceNote}</p>
          <div className="mt-10">
            <TextLink href={hrefFor("contact", locale)} tone="solid">
              {copy.nav.talk}
            </TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}

export function MethodView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  return (
    <>
      <PageHeader index={copy.method.index} title={copy.method.title} lede={copy.method.lede} />
      <section id="diagnostico" className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <DiagnosisOffer locale={locale} variant="full" />
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="grid gap-8 py-16">
          {copy.method.steps.map((step, index) => (
            <article key={step.title} className="grid gap-3 border-t border-border pt-6 sm:grid-cols-12">
              <p className="font-mono text-[11px] tracking-[0.16em] text-signal sm:col-span-2">0{index + 1}</p>
              <div className="sm:col-span-10">
                <h2 className="text-2xl text-foreground">{step.title}</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </article>
          ))}
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.method.principlesTitle}</h2>
          <ul className="mt-6 grid max-w-2xl gap-3">
            {copy.method.principles.map((item) => (
              <li key={item} className="border-t border-border pt-3 text-base text-foreground">
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <section>
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.method.scopeTitle}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.method.scopeLede}</p>
        </Container>
      </section>
    </>
  );
}

export function IdeasView({ locale, items }: { locale: Locale; items: readonly FeedItem[] }) {
  const copy = getDictionary(locale);
  const ordered = [...items].sort(byDate);
  return (
    <>
      <PageHeader index={copy.ideas.index} title={copy.ideas.title} lede={copy.ideas.lede} />
      <section>
        <Container className="py-12 sm:py-16">
          <IdeasBrowser items={ordered} copy={copy} locale={locale} />
        </Container>
      </section>
    </>
  );
}

export function IdeaContextView({ locale, item }: { locale: Locale; item: FeedItem }) {
  const copy = getDictionary(locale);
  return (
    <>
      <PageHeader index={copy.ideas.index} title={item.title} lede={item.lead || item.excerpt} />
      <article>
        <Container className="py-12 sm:py-16">
          <p className="font-mono text-[11px] tracking-[0.14em] text-steel uppercase">
            {item.format === "artigo" ? copy.formats.artigo : copy.formats.post}
            {item.date ? ` · ${formatDate(item.date, locale)}` : ""}
            {item.theme ? ` · ${copy.themes[item.theme]}` : ""}
          </p>
          <div className="mt-8 grid max-w-2xl gap-5">
            {(item.body ?? []).map((block, index) =>
              block.kind === "h" ? (
                <h2 key={index} className="text-2xl text-foreground">
                  {block.text}
                </h2>
              ) : (
                <p key={index} className="text-base leading-relaxed text-foreground/90">
                  {block.text}
                </p>
              )
            )}
          </div>
          {item.url ? (
            <div className="mt-10">
              <TextLink href={item.url}>{item.format === "artigo" ? copy.ideasUi.readArticle : copy.ideasUi.openPost}</TextLink>
            </div>
          ) : null}
        </Container>
      </article>
    </>
  );
}

export function AboutView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  const facts = credentials[locale].filter((item) => isShown(item.value) && isShown(item.detail));
  const notes = credentialNotes[locale];
  const noteLines = [notes.vertical, notes.formation, notes.languages, notes.profile].filter(isShown);
  const portrait = visuals.portrait;
  const showPortrait = isShown(portrait.src);
  return (
    <>
      <PageHeader index={copy.about.index} title={copy.about.title} lede={copy.about.lede} />
      <section className="border-b border-border">
        <Container className="grid gap-12 py-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl text-foreground">{copy.about.acceptTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.about.acceptLede}</p>
            <h2 className="mt-12 text-2xl text-foreground">{copy.about.founderTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.about.founderLede}</p>
          </div>
          {showPortrait ? (
            <figure className="lg:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrait.src}
                alt={slotAlt(portrait, locale)}
                width={640}
                height={800}
                className="w-full max-w-sm border border-border object-cover"
              />
            </figure>
          ) : null}
        </Container>
      </section>
      {facts.length ? (
        <section className="border-b border-border">
          <Container className="grid gap-8 py-16 sm:grid-cols-2">
            {facts.map((item) => (
              <article key={item.id}>
                <p className="font-mono text-[11px] tracking-[0.14em] text-signal uppercase">{item.value}</p>
                <h2 className="mt-2 text-lg text-foreground">{item.label}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </article>
            ))}
          </Container>
        </section>
      ) : null}
      <ReferenceStrip locale={locale} />
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.about.bookTitle}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.about.bookLede}</p>
          {noteLines.length ? (
            <ul className="mt-10 grid max-w-2xl gap-3">
              {noteLines.map((line) => (
                <li key={line} className="border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
                  {line}
                </li>
              ))}
            </ul>
          ) : null}
        </Container>
      </section>
      <section>
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.about.channelsTitle}</h2>
          <p className="mt-4 text-base text-foreground">{site.base}</p>
          <p className="mt-3 text-sm text-muted-foreground">{notes.languages}</p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a className="text-sm text-foreground underline decoration-foreground/30 underline-offset-4" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a
              className="text-sm text-foreground underline decoration-foreground/30 underline-offset-4"
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.linkedinLabel}
            </a>
            {isShown(site.phone) ? <span className="text-sm text-foreground">{site.phone}</span> : null}
            {isShown(site.whatsapp) ? <span className="text-sm text-foreground">{site.whatsapp}</span> : null}
          </p>
        </Container>
      </section>
    </>
  );
}

export function ContactView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  return (
    <>
      <PageHeader index={copy.contact.index} title={copy.contact.title} lede={copy.contact.lede} />
      <section>
        <Container className="grid gap-12 py-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm copy={copy} />
          </div>
          <aside className="lg:col-span-5">
            <p className="kicker text-steel">{copy.common.email}</p>
            <p className="mt-3">
              <a className="text-base text-foreground underline decoration-foreground/30 underline-offset-4" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
            <p className="kicker mt-8 text-steel">{copy.common.linkedin}</p>
            <p className="mt-3">
              <Link
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base text-foreground underline decoration-foreground/30 underline-offset-4"
              >
                {site.linkedinLabel}
              </Link>
            </p>
            {isShown(site.phone) ? <p className="mt-8 text-base text-foreground">{site.phone}</p> : null}
            {isShown(site.whatsapp) ? <p className="mt-3 text-base text-foreground">{site.whatsapp}</p> : null}
          </aside>
        </Container>
      </section>
    </>
  );
}

function DiagnosisOffer({ locale, variant }: { locale: Locale; variant: "short" | "full" }) {
  const copy = getDictionary(locale);
  const offer = copy.diagnosis;
  if (variant === "short") {
    return (
      <div className="mt-10 max-w-2xl border-t border-border pt-8">
        <p className="kicker text-signal">{offer.title}</p>
        <p className="mt-4 text-base leading-relaxed text-foreground">
          {offer.term}. {offer.price}. {offer.clock}
        </p>
        <div className="mt-6">
          <TextLink href={`${hrefFor("method", locale)}#diagnostico`}>{offer.more}</TextLink>
        </div>
      </div>
    );
  }
  return (
    <div>
      <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{offer.title}</h2>
      <dl className="mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
        <div>
          <dt className="kicker text-steel">{offer.termLabel}</dt>
          <dd className="mt-2 text-lg text-foreground">{offer.term}</dd>
        </div>
        <div>
          <dt className="kicker text-steel">{offer.priceLabel}</dt>
          <dd className="mt-2 text-lg text-foreground">{offer.price}</dd>
        </div>
      </dl>
      <div className="mt-8 grid max-w-2xl gap-4 text-base leading-relaxed text-muted-foreground">
        <p>{offer.payment}</p>
        <p>{offer.credit}</p>
        <p>{offer.clock}</p>
      </div>
      <div className="mt-8">
        <TextLink href={hrefFor("contact", locale)} tone="solid">
          {offer.cta}
        </TextLink>
      </div>
    </div>
  );
}

function SectorBlock({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  return (
    <section className="border-b border-border" aria-labelledby="setores-heading">
      <Container className="py-16 sm:py-20">
        <p className="kicker text-signal">{copy.home.sectorEyebrow}</p>
        <h2 id="setores-heading" className="type-display mt-4 max-w-3xl text-3xl sm:text-5xl">
          {copy.home.sectorTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.home.sectorLede}</p>
        <SectorStage sectors={sectors[locale]} label={copy.home.sectorLabel} />
      </Container>
    </section>
  );
}

function byDate(a: FeedItem, b: FeedItem) {
  return (b.date || "").localeCompare(a.date || "");
}
