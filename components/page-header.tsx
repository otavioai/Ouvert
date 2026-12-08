import { Container } from "@/components/container";

export function PageHeader({
  index,
  title,
  lede,
}: {
  index: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="instrument-grid relative border-b border-border">
      <Container className="py-14 sm:py-20 lg:py-24">
        <p className="kicker text-signal">{index}</p>
        <h1 className="type-display mt-6 max-w-4xl text-[2.5rem] whitespace-pre-line sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {lede ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {lede}
          </p>
        ) : null}
      </Container>
    </header>
  );
}
