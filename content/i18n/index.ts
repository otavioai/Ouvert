import { aiModelsLabel } from "@/content/ai-claim";

import { pt } from "./pt";

/**
 * English later:
 * 1. Add "en" to `locales`.
 * 2. Create content/i18n/en.ts with `const en: Dictionary`.
 * 3. Register it in `dictionaries`.
 * 4. Give the same locale key to content/briefings.ts, estudos.ts,
 *    atuacao.ts, casos.ts, credenciais.ts and livro.ts.
 * 5. Either keep Portuguese URLs or move routes under app/[locale].
 * Do not ship a second language until the dictionary and the content files match.
 */
export const locales = ["pt"] as const;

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

const dictionaries: Record<Locale, Dictionary> = { pt };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

/** Replaces {modelos}. The proprietary word itself lives only in content/ai-claim.ts. */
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
