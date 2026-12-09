import type { Locale } from "@/content/i18n";

export const routeKeys = ["home", "practice", "diagnosis", "method", "ideas", "about", "contact"] as const;
export type RouteKey = (typeof routeKeys)[number];

const slugs: Record<Exclude<RouteKey, "home">, Record<Locale, string>> = {
  practice: {
    pt: "o-que-fazemos",
    en: "what-we-do",
    es: "que-hacemos",
    fr: "ce-que-nous-faisons",
  },
  diagnosis: {
    pt: "diagnostico",
    en: "diagnosis",
    es: "diagnostico",
    fr: "diagnostic",
  },
  method: {
    pt: "como-trabalhamos",
    en: "how-we-work",
    es: "como-trabajamos",
    fr: "comment-nous-travaillons",
  },
  ideas: { pt: "ideias", en: "ideas", es: "ideas", fr: "idees" },
  about: { pt: "sobre", en: "about", es: "acerca", fr: "a-propos" },
  contact: { pt: "contato", en: "contact", es: "contacto", fr: "contact" },
};

const legacy: Record<string, RouteKey> = {
  atuacao: "practice",
  estudos: "ideas",
  briefing: "ideas",
  casos: "home",
  livro: "about",
  sobre: "about",
  contato: "contact",
  diagnostico: "diagnosis",
  diagnosis: "diagnosis",
  diagnostic: "diagnosis",
  "o-que-fazemos": "practice",
  "como-trabalhamos": "method",
  ideias: "ideas",
  "what-we-do": "practice",
  "how-we-work": "method",
  ideas: "ideas",
  about: "about",
  contact: "contact",
  "que-hacemos": "practice",
  "como-trabajamos": "method",
  acerca: "about",
  contacto: "contact",
  "ce-que-nous-faisons": "practice",
  "comment-nous-travaillons": "method",
  idees: "ideas",
  "a-propos": "about",
};

export function hrefFor(key: RouteKey, locale: Locale) {
  if (key === "home") return locale === "pt" ? "/" : `/${locale}/`;
  const slug = slugs[key][locale];
  return locale === "pt" ? `/${slug}/` : `/${locale}/${slug}/`;
}

export function routeKeyFromPath(path: string): RouteKey | null {
  const parts = path.split("/").filter(Boolean);
  const locale = parts[0] === "en" || parts[0] === "es" || parts[0] === "fr" ? parts.shift() : "pt";
  void locale;
  if (parts.length === 0) return "home";
  return legacy[parts[0]] ?? null;
}

export function siblingHref(path: string, locale: Locale) {
  const key = routeKeyFromPath(path);
  return hrefFor(key ?? "home", locale);
}

export function requestHref(locale: Locale) {
  return `${hrefFor("contact", locale)}?interesse=diagnostico`;
}
