import { Container } from "@/components/container";
import { SlotMedia } from "@/components/slot-media";
import { PageHeader } from "@/components/page-header";
import { TextLink } from "@/components/text-link";
import { offers } from "@/content/atuacao";
import { fill, getDictionary, type Locale } from "@/content/i18n";
import { localizeHref } from "@/lib/i18n-path";
import { practices } from "@/content/mapa";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  getDictionary("pt"),
  "/atuacao",
  "titleAtuacao",
  "descriptionAtuacao",
  "pt"
);

export default function Page() {
  return <AtuacaoView locale="pt" />;
}

export function AtuacaoView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [lead, ...rest] = offers[locale];

  return (
    <>
      <PageHeader
        index={dict.atuacao.index}
        title={dict.atuacao.title}
        lede={fill(dict.atuacao.lede)}
      />

      <section className="border-b border-border" aria-labelledby="oferta-central">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="kicker text-signal">{lead.eyebrow}</p>
            <h2
              id="oferta-central"
              className="type-display mt-4 text-4xl text-signal sm:text-5xl"
            >
              {lead.title}
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="max-w-2xl text-lg leading-relaxed">
              {fill(lead.summary)}
            </p>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              <span className="kicker text-steel">{dict.atuacao.forWho}</span>
              <span className="mt-2 block text-base normal-case tracking-normal">
                {lead.forWho}
              </span>
            </p>
            <dl className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
              <div className="bg-background px-5 py-6">
                <dt className="kicker text-steel">{dict.atuacao.price}</dt>
                <dd className="mt-3 font-mono text-sm tracking-wide">
                  {lead.price ?? dict.common.pending}
                </dd>
              </div>
              <div className="bg-background px-5 py-6">
                <dt className="kicker text-steel">{dict.atuacao.term}</dt>
                <dd className="mt-3 font-mono text-sm tracking-wide">
                  {lead.term ?? dict.common.pending}
                </dd>
              </div>
            </dl>
            <h3 className="kicker mt-8 text-steel">{dict.atuacao.includes}</h3>
            <ul className="mt-4 max-w-xl divide-y divide-border border-y border-border">
              {lead.includes.map((item) => (
                <li key={item} className="py-3 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-b border-border" aria-labelledby="frentes-ia">
        <h2 id="frentes-ia" className="sr-only">
          {dict.home.practiceTitle}
        </h2>
        {practices[locale].map((item, index) => {
          const points =
            index === 0
              ? lead.includes.slice(0, 2)
              : index === 1
                ? ["Receita, margem e caixa"]
                : lead.includes.slice(2);
          return (
          <article
            key={item.id}
            className="grid border-t border-border lg:grid-cols-2"
          >
            <div className="relative h-64 lg:h-auto lg:min-h-80">
              <SlotMedia
                slot={{ kind: "image", src: item.image, alt: "" }}
                fallback={
                  [
                    "/visuals/sector-finance.jpg",
                    "/visuals/sector-agro.jpg",
                    "/visuals/sector-tech.jpg",
                  ][index] ?? "/visuals/sector-tech.jpg"
                }
                alt=""
                locale={locale}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
              <p className="kicker text-signal">{item.index}</p>
              <h3 className="type-display mt-4 text-4xl">{item.title}</h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                {item.text}
              </p>
              <ul className="mt-6 max-w-xl divide-y divide-border border-y border-border">
                {points.map((point) => (
                    <li key={point} className="py-3 text-sm">
                      {point}
                    </li>
                  ))}
              </ul>
            </div>
          </article>
          );
        })}
      </section>

      <section className="border-b border-border" aria-labelledby="frentes">
        <Container className="py-16 sm:py-20">
          <p className="kicker text-steel">Finanças · diagnóstico · M&A</p>
          <h2 id="frentes" className="type-display mt-4 text-3xl sm:text-4xl">
            {dict.atuacao.earlier}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.atuacao.earlierLede}
          </p>
          <div className="mt-12 divide-y divide-border border-y border-border">
            {rest.map((offer, index) => (
              <article
                key={offer.id}
                className="grid gap-6 py-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <p className="kicker text-steel">
                    {String(index + 2).padStart(2, "0")}  /  {offer.eyebrow}
                  </p>
                  <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em]">
                    {offer.title}
                  </h3>
                  <p className="mt-4 font-mono text-[12px] tracking-[0.04em] text-foreground">
                    {offer.price}
                    <span className="px-2 text-steel">·</span>
                    {offer.term}
                  </p>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                    {offer.summary}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {offer.forWho}
                  </p>
                  {offer.note ? (
                    <p className="mt-4 text-sm leading-relaxed text-foreground">
                      {offer.note}
                    </p>
                  ) : null}
                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {offer.includes.map((item) => (
                      <li
                        key={item}
                        className="border-t border-border pt-2 text-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10">
            <TextLink href={localizeHref("/contato", locale)}>{dict.nav.contato}</TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}
