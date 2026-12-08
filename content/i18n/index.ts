import enJson from "@/content/copy/en.json";
import esJson from "@/content/copy/es.json";
import frJson from "@/content/copy/fr.json";

import { aiModelsLabel } from "@/content/ai-claim";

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

export function navigation(copy: Dictionary) {
  return [
    { href: "/", label: copy.nav.inicio, index: "00" },
    { href: "/atuacao", label: copy.nav.atuacao, index: "01" },
    { href: "/casos", label: copy.nav.casos, index: "02" },
    { href: "/estudos", label: copy.nav.estudos, index: "03" },
    { href: "/briefing", label: copy.nav.briefing, index: "04" },
    { href: "/livro", label: copy.nav.livro, index: "05" },
    { href: "/sobre", label: copy.nav.sobre, index: "06" },
    { href: "/contato", label: copy.nav.contato, index: "07" },
  ] as const;
}
