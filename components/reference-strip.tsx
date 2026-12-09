import references from "@/content/copy/references.json";
import { getDictionary, type Locale } from "@/content/i18n";
import type { ReferenceItem } from "@/content/types";
import { isShown } from "@/lib/shown";

const items = (references as ReferenceItem[]).filter(
  (item) => item.authorized && isShown(item.name)
);

function captionFor(item: ReferenceItem, locale: Locale) {
  if (!item.captionConfirmed) return "";
  if (locale === "pt") return item.caption?.trim() || "";
  return item.captionI18n?.[locale]?.trim() || item.caption?.trim() || "";
}

export function ReferenceStrip({ locale }: { locale: Locale }) {
  if (!items.length) return null;
  const copy = getDictionary(locale);
  return (
    <section className="border-b border-border" aria-labelledby="experiencia-heading">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <h2 id="experiencia-heading" className="kicker text-steel">
          {copy.experience.heading}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {items.map((item) => {
            const caption = captionFor(item, locale);
            return (
              <li key={item.id}>
                <p className="text-sm text-foreground">{item.name}</p>
                {caption ? <p className="text-xs text-muted-foreground">{caption}</p> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
