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

export { HomeView } from "@/components/home-view";

export function PracticeView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  return (
    <>
      <PageHeader index={copy.practice.index} title={copy.practice.title} lede={copy.practice.lede} />
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="text-2xl text-foreground">{copy.home.offeringsTitle}</h2>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {copy.home.offerings.map((item) => (
              <article key={item.title} className="border-t border-border pt-4">
                <h3 className="text-xl text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-8">
            <TextLink href={hrefFor("diagnosis", locale)}>{copy.home.offerCta}</TextLink>
          </div>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.practice.levelsTitle}</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {copy.practice.levels.map((item) => (
              <article key={item.title}>
                <h3 className="text-lg text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <SectorBlock locale={locale} />
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.home.lensesTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm text-steel">{copy.home.lensesNote}</p>
          <ul className="mt-8 grid max-w-2xl gap-3">
            {copy.home.lenses.map((item) => (
              <li key={item.title} className="border-t border-border pt-3 text-base text-foreground">
                {item.title}
              </li>
            ))}
          </ul>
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
        <Container className="py-12">
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.method.link}</p>
          <div className="mt-6">
            <TextLink href={hrefFor("diagnosis", locale)}>{copy.diagnosis.more}</TextLink>
          </div>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="grid gap-10 py-16">
          {copy.method.steps.map((step, index) => (
            <article key={step.title} className="grid gap-3 border-t border-border pt-6 sm:grid-cols-12">
              <p className="font-mono text-[11px] tracking-[0.16em] text-signal sm:col-span-2">0{index + 1}</p>
              <div className="sm:col-span-10">
                <h2 className="text-2xl text-foreground">{step.title}</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{step.text}</p>
                <dl className="mt-4 grid max-w-2xl gap-3 text-sm leading-relaxed">
                  <div>
                    <dt className="kicker text-steel">{copy.method.inputsLabel}</dt>
                    <dd className="mt-1 text-foreground">{step.inputs}</dd>
                  </div>
                  <div>
                    <dt className="kicker text-steel">{copy.method.outputLabel}</dt>
                    <dd className="mt-1 text-foreground">{step.output}</dd>
                  </div>
                  <div>
                    <dt className="kicker text-steel">{copy.method.rolesLabel}</dt>
                    <dd className="mt-1 text-foreground">{step.roles}</dd>
                  </div>
                </dl>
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
            <a className="text-sm text-foreground underline decoration-foreground/30 underline-offset-4" href={hrefFor("contact", locale)}>
              {copy.nav.talk}
            </a>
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
        <SectorStage sectors={sectors[locale]} label={copy.home.questionLabel} />
      </Container>
    </section>
  );
}

function byDate(a: FeedItem, b: FeedItem) {
  return (b.date || "").localeCompare(a.date || "");
}
