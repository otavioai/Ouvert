import { Container } from "@/components/container";
import { TextLink } from "@/components/text-link";
import { site } from "@/content/site";

export function RedirectNotice({ to }: { to: string }) {
  const absolute = to.startsWith("http") ? to : `${site.url}${to}`;
  return (
    <section className="border-b border-border">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <meta name="robots" content="noindex, follow" />
      <link rel="canonical" href={absolute} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <Container className="py-20 sm:py-28">
        <h1 className="type-display max-w-3xl text-4xl sm:text-5xl">Esta página mudou de endereço.</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
          O conteúdo está no endereço novo.
        </p>
        <div className="mt-10">
          <TextLink href={to}>Seguir</TextLink>
        </div>
      </Container>
    </section>
  );
}
