import { IdeasBrowser } from "@/components/ideas-browser";
import { Container } from "@/components/container";
import { ReferenceStrip } from "@/components/reference-strip";
import { SectorStage } from "@/components/sector-stage";
import { TextLink } from "@/components/text-link";
import { getDictionary, type Locale } from "@/content/i18n";
import { sectors } from "@/content/mapa";
import type { FeedItem } from "@/content/types";
import { hrefFor, requestHref } from "@/lib/routes";

export function HomeView({ locale, items }: { locale: Locale; items: readonly FeedItem[] }) {
  const copy = getDictionary(locale);
  const home = copy.home;
  const recent = [...items].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 4);
  const arrows = ["→", "↔", "↔", "→", "→"];

  return (
    <>
      <header className="instrument-grid border-b border-border">
        <Container className="py-16 sm:py-24 lg:py-28">
          <p className="kicker text-signal">{home.eyebrow}</p>
          <h1 className="type-display mt-6 max-w-4xl text-[2.4rem] sm:text-6xl lg:text-7xl">{home.title}</h1>
          <p className="mt-6 font-mono text-[12px] tracking-[0.12em] text-steel uppercase">{home.sectorsLine}</p>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{home.lede}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <TextLink href={hrefFor("diagnosis", locale)} tone="solid">
              {home.ctaPrimary}
            </TextLink>
            <TextLink href={hrefFor("method", locale)}>{home.ctaSecondary}</TextLink>
          </div>
          <p className="mt-8 text-sm text-foreground">{home.tagline}</p>
        </Container>
      </header>

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.problemTitle}</h2>
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {home.problems.map((item) => (
              <li key={item} className="border-t border-border pt-4 text-base leading-relaxed text-muted-foreground">
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.offerTitle}</h2>
          <dl className="mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
            <div>
              <dt className="kicker text-steel">{copy.diagnosis.termLabel}</dt>
              <dd className="mt-2 text-lg text-foreground">{copy.diagnosis.term}</dd>
            </div>
            <div>
              <dt className="kicker text-steel">{copy.diagnosis.priceLabel}</dt>
              <dd className="mt-2 text-lg text-foreground">{copy.diagnosis.price}</dd>
            </div>
          </dl>
          <div className="mt-6 grid max-w-2xl gap-3 text-base leading-relaxed text-muted-foreground">
            <p>{copy.diagnosis.payment}</p>
            <p>{copy.diagnosis.credit}</p>
            <p>{copy.diagnosis.clock}</p>
          </div>
          <div className="mt-8">
            <TextLink href={hrefFor("diagnosis", locale)} tone="solid">
              {home.offerCta}
            </TextLink>
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="setores-heading">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-signal">{home.sectorEyebrow}</p>
          <h2 id="setores-heading" className="type-display mt-4 max-w-3xl text-3xl sm:text-5xl">
            {home.sectorTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{home.sectorLede}</p>
          <p className="mt-3 max-w-2xl text-sm text-steel">{home.questionNote}</p>
          <SectorStage sectors={sectors[locale]} label={home.questionLabel} />
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="modelo-heading">
        <Container className="py-16 sm:py-20">
          <h2 id="modelo-heading" className="type-display max-w-3xl text-3xl sm:text-5xl">
            {home.modelTitle}
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">{home.modelText}</p>
          <p className="mt-3 text-sm text-steel">{home.modelNote}</p>
          <figure className="mt-10 border border-border p-4 sm:p-6">
            <p className="kicker text-signal">{home.diagramWrap}</p>
            <ol className="mt-6 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
              {home.diagramNodes.map((node, index) => (
                <li key={node} className="flex items-center gap-3">
                  <span className="border border-border px-3 py-3 text-sm text-foreground">{node}</span>
                  {index < arrows.length ? (
                    <span aria-hidden="true" className="text-signal">
                      {arrows[index]}
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
            <figcaption className="sr-only">{home.diagramAlt}</figcaption>
          </figure>
          <h3 className="mt-10 text-xl text-foreground">{home.flowTitle}</h3>
          <ol className="mt-4 flex flex-wrap items-center gap-3">
            {home.flow.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="border border-signal/50 px-3 py-2 font-mono text-[11px] tracking-[0.14em] text-signal uppercase">
                  {step}
                </span>
                {index < home.flow.length - 1 ? (
                  <span aria-hidden="true" className="text-steel">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.lensesTitle}</h2>
          <p className="mt-4 max-w-2xl text-sm text-steel">{home.lensesNote}</p>
          <ol className="mt-10 grid gap-8">
            {home.lenses.map((item, index) => (
              <li key={item.title} className="grid gap-2 border-t border-border pt-6 sm:grid-cols-12">
                <p className="font-mono text-[11px] tracking-[0.16em] text-signal sm:col-span-2">0{index + 1}</p>
                <div className="sm:col-span-10">
                  <h3 className="text-xl text-foreground">{item.title}</h3>
                  <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.pathTitle}</h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left">
              <caption className="sr-only">{home.pathTitle}</caption>
              <thead>
                <tr className="border-b border-border font-mono text-[11px] tracking-[0.14em] text-steel uppercase">
                  <th scope="col" className="py-3 pr-4 font-normal">
                    {home.pathHeadDoes}
                  </th>
                  <th scope="col" className="py-3 pr-4 font-normal" />
                  <th scope="col" className="py-3 font-normal">
                    {home.pathHeadOutput}
                  </th>
                </tr>
              </thead>
              <tbody>
                {home.pathSteps.map((step) => (
                  <tr key={step.name} className="border-b border-border align-top">
                    <th scope="row" className="py-4 pr-4 text-base font-medium text-foreground">
                      {step.name}
                    </th>
                    <td className="py-4 pr-4 text-sm leading-relaxed text-muted-foreground">{step.does}</td>
                    <td className="py-4 text-sm leading-relaxed text-foreground">{step.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-foreground">{home.pathNote}</p>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.offeringsTitle}</h2>
          <p className="mt-4 max-w-2xl text-sm text-steel">{home.offeringsNote}</p>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {home.offerings.map((item) => (
              <article key={item.title} className="border-t border-border pt-4">
                <h3 className="text-xl text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <ReferenceStrip locale={locale} />

      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.ideasTitle}</h2>
          <div className="mt-10">
            <IdeasBrowser items={recent} copy={copy} locale={locale} limit={4} linkLabel={copy.ideasUi.readLinkedIn} />
          </div>
          <div className="mt-8">
            <TextLink href={hrefFor("ideas", locale)}>{home.ideasCta}</TextLink>
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-16 sm:py-24">
          <h2 className="type-display max-w-3xl text-3xl sm:text-5xl">{home.closeTitle}</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">{home.closeLede}</p>
          <div className="mt-10">
            <TextLink href={requestHref(locale)} tone="solid">
              {home.closeCta}
            </TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}
