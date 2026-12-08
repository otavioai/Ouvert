import references from "@/content/copy/references.json";
import { getDictionary, type Locale } from "@/content/i18n";
import type { ReferenceItem } from "@/content/types";
import { isShown } from "@/lib/shown";

const items = (references as ReferenceItem[]).filter(
  (item) => item.authorized && isShown(item.name)
);

export function ReferenceStrip({ locale }: { locale: Locale }) {
  if (!items.length) return null;
  const copy = getDictionary(locale);
  return (
    <section className="border-b border-border" aria-label="Referências">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-5 py-8 sm:px-8">
        {items.map((item) => (
          <figure key={item.id} className="flex items-center gap-3">
            {isShown(item.logo) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.logo} alt="" className="h-8 w-auto opacity-80" />
            ) : null}
            <figcaption>
              <span className="block text-sm text-foreground">{item.name}</span>
              <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                {copy.relations[item.kind]}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
