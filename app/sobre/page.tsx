import { Container } from "@/components/container";
import { SlotMedia } from "@/components/slot-media";
import { PageHeader } from "@/components/page-header";
import { TextLink } from "@/components/text-link";
import { credentialNotes, credentials } from "@/content/credenciais";
import { fill, getDictionary, type Locale } from "@/content/i18n";
import { localizeHref } from "@/lib/i18n-path";
import { recommendations } from "@/content/recomendacoes";
import { site } from "@/content/site";
import { visuals } from "@/content/visuals";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "/sobre", "titleSobre", "descriptionSobre", "pt");

export default function Page() {
  return <SobreView locale="pt" />;
}

export function SobreView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const notes = credentialNotes[locale];

  return (
    <>
      <PageHeader
        index={dict.sobre.index}
        title={dict.sobre.title}
        lede={dict.sobre.lede}
      />
      <section className="border-b border-border">
        <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="kicker text-steel">{dict.sobre.firmTitle}</p>
            <p className="mt-4 max-w-xl text-lg leading-relaxed">
              {fill(dict.sobre.firmBody)}
            </p>
            <p className="kicker mt-12 text-steel">{dict.sobre.personTitle}</p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              {dict.sobre.personBody}
            </p>
            <dl className="mt-8 max-w-xl divide-y divide-border border-y border-border">
              <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="kicker text-steel">{dict.sobre.base}</dt>
                <dd className="text-sm">{site.base}</dd>
              </div>
              <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="kicker text-steel">{dict.common.email}</dt>
                <dd className="text-sm">
                  <a
                    href={`mailto:${site.email}`}
                    className="underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
                  >
                    {site.email}
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="kicker text-steel">{dict.sobre.linkedin}</dt>
                <dd className="text-sm">
                  <a
                    href={site.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
                  >
                    {site.linkedinLabel}
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="kicker text-steel">{dict.sobre.languages}</dt>
                <dd className="text-sm leading-relaxed">{notes.languages}</dd>
              </div>
              <div className="py-4 font-mono text-sm tracking-[0.04em] text-steel">
                {dict.sobre.dates}
              </div>
            </dl>
          </div>
          <div className="lg:col-span-5">
            <SlotMedia
              slot={visuals.portrait}
              fallback="/portraits/otavio-linkedin.jpg"
              alt="Otávio Berti, foto pública do LinkedIn"
              width={200}
              height={200}
              className="h-auto w-[200px] max-w-full border border-border"
            />
            <p className="kicker mt-4 max-w-xs text-steel">{dict.sobre.portrait}</p>
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="historico">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-steel">{dict.sobre.history}</p>
          <h2 id="historico" className="type-display mt-4 text-3xl sm:text-4xl">
            {dict.home.credTitle}
          </h2>
          <ul className="mt-10 divide-y divide-border border-y border-border">
            {credentials[locale].map((item) => (
              <li
                key={item.id}
                className="grid gap-2 py-6 sm:grid-cols-[12rem_1fr] sm:gap-8"
              >
                <p className="text-xl font-medium tracking-[-0.02em]">
                  {item.value}
                </p>
                <div>
                  <p className="kicker text-steel">{item.label}</p>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 max-w-2xl space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>{notes.vertical}</p>
            <p>{notes.units}</p>
            <p>{notes.formation}</p>
            <p>{notes.profile}</p>
            <p>{notes.automation}</p>
          </div>
          <h2 className="type-display mt-16 text-3xl sm:text-4xl">
            {dict.sobre.quotes}
          </h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {recommendations[locale].map((item) => (
              <figure key={item.url} className="border-t border-border pt-6">
                <blockquote className="text-base leading-relaxed">
                  {item.quote}
                </blockquote>
                <figcaption className="mt-4 text-sm text-muted-foreground">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
                  >
                    {item.name}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10">
            <TextLink href={localizeHref("/atuacao", locale)}>{dict.nav.atuacao}</TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}
