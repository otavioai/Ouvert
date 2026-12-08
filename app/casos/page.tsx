import { Container } from "@/components/container";
import { SlotMedia } from "@/components/slot-media";
import { PageHeader } from "@/components/page-header";
import { TextLink } from "@/components/text-link";
import { cases } from "@/content/casos";
import { visuals } from "@/content/visuals";
import { getDictionary, type Locale } from "@/content/i18n";
import { localizeHref } from "@/lib/i18n-path";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "/casos", "titleCasos", "descriptionCasos", "pt");

export default function Page() {
  return <CasosView locale="pt" />;
}

export function CasosView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const dossier = cases[locale][0];

  if (!dossier) {
    return (
      <PageHeader
        index={dict.casos.index}
        title={dict.casos.title}
        lede={dict.casos.lede}
      />
    );
  }

  return (
    <>
      <PageHeader
        index={dict.casos.index}
        title={dict.casos.title}
        lede={dict.casos.lede}
      />
      <section className="relative min-h-[18rem] border-b border-border sm:min-h-[26rem]">
        <SlotMedia
          slot={visuals.casosImage}
          fallback="/photos/vineyard.jpg"
          alt="Vinhedo, sem identificação de propriedade."
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/45" />
      </section>
      <section className="border-b border-border">
        <Container className="py-16 sm:py-20">
          <article>
            <p className="kicker text-steel">{dossier.classification}</p>
            <h2 className="type-display mt-4 max-w-3xl text-3xl sm:text-5xl">
              {dossier.title}
            </h2>
            <dl className="mt-12 border-t border-border">
              {dossier.fields.map((field) => (
                <div
                  key={field.label}
                  className="grid gap-2 border-b border-border py-6 sm:grid-cols-[12rem_1fr] sm:gap-8 sm:py-7"
                >
                  <dt className="kicker text-steel">{field.label}</dt>
                  <dd
                    className={
                      field.pending
                        ? "font-mono text-sm tracking-[0.08em] text-steel"
                        : "max-w-2xl text-base leading-relaxed"
                    }
                  >
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
          <div className="mt-12">
            <TextLink href={localizeHref("/contato", locale)}>{dict.nav.contato}</TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}
