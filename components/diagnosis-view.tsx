import { Container } from "@/components/container";
import { PageHeader } from "@/components/page-header";
import { TextLink } from "@/components/text-link";
import visibility from "@/content/copy/visibility.json";
import { getDictionary, type Locale } from "@/content/i18n";
import { hrefFor, requestHref } from "@/lib/routes";

export function DiagnosisView({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  const page = copy.diagnosisPage;
  const offer = copy.diagnosis;
  const showDeliverables = visibility.deliverables && offer.deliverables.some((item) => item.trim());
  const showChannel = visibility.dataChannel && page.dataText.trim();

  return (
    <>
      <PageHeader index={page.index} title={page.title} lede={page.lede} />
      <section className="border-b border-border">
        <Container className="grid gap-10 py-16 sm:py-20">
          <div>
            <h2 className="text-2xl text-foreground">{page.scopeTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{page.scope}</p>
          </div>
          <div>
            <h2 className="text-2xl text-foreground">{page.inputsTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{page.inputs}</p>
          </div>
          <dl className="grid max-w-xl gap-6 sm:grid-cols-2">
            <div>
              <dt className="kicker text-steel">{offer.termLabel}</dt>
              <dd className="mt-2 text-lg text-foreground">{offer.term}</dd>
            </div>
            <div>
              <dt className="kicker text-steel">{offer.priceLabel}</dt>
              <dd className="mt-2 text-lg text-foreground">{offer.price}</dd>
            </div>
          </dl>
          <div className="grid max-w-2xl gap-3 text-base leading-relaxed text-muted-foreground">
            <p>{offer.payment}</p>
            <p>{offer.credit}</p>
            <p>{offer.clock}</p>
          </div>
          {showDeliverables ? (
            <div>
              <h2 className="text-2xl text-foreground">{page.deliverablesTitle}</h2>
              <ul className="mt-4 grid max-w-2xl gap-3">
                {offer.deliverables.filter((item) => item.trim()).map((item) => (
                  <li key={item} className="border-t border-border pt-3 text-base text-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <h2 className="text-2xl text-foreground">{page.limitsTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{page.limits}</p>
          </div>
          {showChannel ? (
            <div>
              <h2 className="text-2xl text-foreground">{page.dataTitle}</h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{page.dataText}</p>
            </div>
          ) : null}
          {visibility.dataGovernance ? (
            <div>
              <h2 className="text-2xl text-foreground">{copy.governance.title}</h2>
              <div className="mt-4 grid max-w-2xl gap-4">
                {copy.governance.items
                  .filter((item) => item.text.trim())
                  .map((item) => (
                    <article key={item.title}>
                      <h3 className="text-lg text-foreground">{item.title}</h3>
                      <p className="mt-2 text-base leading-relaxed text-muted-foreground">{item.text}</p>
                    </article>
                  ))}
              </div>
            </div>
          ) : null}
          {visibility.fit && (copy.fit.fits.trim() || copy.fit.notFit.trim()) ? (
            <div>
              <h2 className="text-2xl text-foreground">{copy.fit.title}</h2>
              {copy.fit.fits.trim() ? (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.fit.fits}</p>
              ) : null}
              {copy.fit.notFit.trim() ? (
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{copy.fit.notFit}</p>
              ) : null}
            </div>
          ) : null}
          <div>
            <TextLink href={requestHref(locale)} tone="solid">
              {page.cta}
            </TextLink>
          </div>
        </Container>
      </section>
      <section className="border-b border-border">
        <Container className="py-16">
          <h2 className="text-2xl text-foreground">{copy.faq.title}</h2>
          <div className="mt-8 grid max-w-2xl gap-6">
            {copy.faq.items.map((item) => (
              <article key={item.q}>
                <h3 className="text-lg text-foreground">{item.q}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{item.a}</p>
              </article>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-sm text-steel">
            {page.bridge}{" "}
            <a className="text-foreground underline decoration-foreground/30 underline-offset-4" href={hrefFor("method", locale)}>
              {copy.nav.method}
            </a>
          </p>
        </Container>
      </section>
    </>
  );
}
