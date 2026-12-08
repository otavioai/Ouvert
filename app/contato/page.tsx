import { ContactForm } from "@/components/contact-form";
import { SlotMedia } from "@/components/slot-media";
import { Container } from "@/components/container";
import { PageHeader } from "@/components/page-header";
import { getDictionary, type Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { visuals } from "@/content/visuals";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(getDictionary("pt"), "/contato", "titleContato", "descriptionContato", "pt");

export default function Page() {
  return <ContatoView locale="pt" />;
}

export function ContatoView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <>
      <PageHeader
        index={dict.contato.index}
        title={dict.contato.title}
        lede={dict.contato.lede}
      />
      <section className="relative border-b border-border">
        <SlotMedia
          slot={visuals.contatoHero}
          fallback="/visuals/hero-field.jpg"
          locale={locale}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-background/80" />
        <Container className="relative grid gap-14 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker text-steel">{dict.contato.direct}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-flex max-w-full text-xl break-all underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground sm:text-2xl"
            >
              {site.email}
            </a>
            <p className="mt-6 text-sm text-muted-foreground">{site.base}</p>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex text-sm underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
            >
              {site.linkedinLabel}
            </a>
            <p className="mt-8 font-mono text-[11px] tracking-[0.08em] text-steel uppercase">
              {dict.contato.pendingChannels}
            </p>
          </div>
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-medium tracking-[-0.02em]">
              {dict.contato.formTitle}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {dict.contato.formLede}
            </p>
            <div className="mt-8">
              <ContactForm copy={dict} email={site.email} />
            </div>
            <noscript>
              <p className="mt-4 text-sm text-muted-foreground">
                {dict.contato.noscript}{" "}
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </noscript>
          </div>
        </Container>
      </section>
    </>
  );
}
