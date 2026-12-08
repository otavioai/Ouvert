import { Container } from "@/components/container";
import { PageHeader } from "@/components/page-header";
import { getDictionary, type Locale } from "@/content/i18n";
import { book } from "@/content/livro";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "/livro", "titleLivro", "descriptionLivro", "pt");

export default function Page() {
  return <LivroView locale="pt" />;
}

export function LivroView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const volume = book[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: volume.title,
    author: {
      "@type": "Person",
      name: site.personFull,
    },
    inLanguage: site.locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeader
        index={dict.livro.index}
        title={volume.title}
        lede={dict.livro.lede}
      />
      <section className="border-b border-border">
        <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex border border-signal px-2 py-1 font-mono text-[11px] tracking-[0.2em] text-signal uppercase">
              {dict.common.comingSoon}
            </p>
            <p className="mt-8 max-w-xl text-lg leading-relaxed">
              {volume.summary}
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
              {dict.livro.criterionBody}
            </p>
            <p className="mt-8 text-sm text-foreground">{dict.livro.noLink}</p>
          </div>
          <dl className="border-t border-border lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-10">
            <div className="border-b border-border py-5">
              <dt className="kicker text-steel">Autor</dt>
              <dd className="mt-2 text-base">{volume.author}</dd>
              <dd className="mt-1 text-sm text-muted-foreground">
                {site.personFull}
              </dd>
            </div>
            {volume.pending.map((item) => (
              <div key={item} className="border-b border-border py-5">
                <dd className="font-mono text-sm tracking-[0.06em] text-steel">
                  {item}
                </dd>
              </div>
            ))}
            <div className="py-5">
              <dd className="text-sm leading-relaxed">{dict.common.noBuyLink}</dd>
            </div>
          </dl>
        </Container>
      </section>
    </>
  );
}
