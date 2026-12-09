import enJson from "@/content/copy/en.json";
import esJson from "@/content/copy/es.json";
import frJson from "@/content/copy/fr.json";

import { aiModelsLabel } from "@/content/ai-claim";
import { hrefFor, requestHref, type RouteKey } from "@/lib/routes";

import { pt } from "./pt";

export const locales = ["pt", "en", "es", "fr"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "pt";

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer U)[]
        ? readonly Widen<U>[]
        : T extends object
          ? { [K in keyof T]: Widen<T[K]> }
          : T;

export type Dictionary = Widen<typeof pt>;

function withFallback<T>(base: T, over: unknown): T {
  if (typeof base === "string") {
    return (typeof over === "string" && over.trim() ? over : base) as T;
  }
  if (Array.isArray(base)) {
    return (Array.isArray(over) ? over : base) as T;
  }
  if (base && typeof base === "object") {
    const source =
      over && typeof over === "object" ? (over as Record<string, unknown>) : {};
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(base as object)) {
      out[key] = withFallback((base as Record<string, unknown>)[key], source[key]);
    }
    return out as T;
  }
  return (over ?? base) as T;
}

const dictionaries: Record<Locale, Dictionary> = {
  pt,
  en: withFallback(pt, enJson),
  es: withFallback(pt, esJson),
  fr: withFallback(pt, frJson),
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

export function fill(template: string, label: string = aiModelsLabel()) {
  return template.replaceAll("{modelos}", label);
}

export function navigation(copy: Dictionary, locale: Locale = defaultLocale) {
  const items: { key: RouteKey; href: string; label: string; index: string; cta?: boolean }[] = [
    { key: "practice", href: hrefFor("practice", locale), label: copy.nav.practice, index: "01" },
    { key: "diagnosis", href: hrefFor("diagnosis", locale), label: copy.nav.diagnosis, index: "02" },
    { key: "method", href: hrefFor("method", locale), label: copy.nav.method, index: "03" },
    { key: "ideas", href: hrefFor("ideas", locale), label: copy.nav.ideas, index: "04" },
    { key: "about", href: hrefFor("about", locale), label: copy.nav.about, index: "05" },
  ];
  return items;
}

export function footerNavigation(copy: Dictionary, locale: Locale = defaultLocale) {
  return [
    ...navigation(copy, locale),
    { key: "contact" as const, href: hrefFor("contact", locale), label: copy.nav.talk, index: "06", cta: true },
  ];
}

export { requestHref };
