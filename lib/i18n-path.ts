import { locales, type Locale } from "@/content/i18n";

export const prefixedLocales = ["en", "es", "fr"] as const;

export function isPrefixedLocale(value: string): value is "en" | "es" | "fr" {
  return value === "en" || value === "es" || value === "fr";
}

export function localeFromPath(path: string): Locale {
  const first = path.split("/").filter(Boolean)[0] ?? "";
  if (isPrefixedLocale(first)) return first;
  return "pt";
}

export function stripLocale(path: string) {
  const parts = path.split("/").filter(Boolean);
  if (isPrefixedLocale(parts[0] || "")) parts.shift();
  const rest = `/${parts.join("/")}`;
  return rest === "/" ? "/" : rest.replace(/\/$/, "");
}

export function localizeHref(path: string, locale: Locale) {
  const bare = stripLocale(path);
  const suffix = bare === "/" ? "/" : `${bare}/`;
  if (locale === "pt") return suffix;
  return bare === "/" ? `/${locale}/` : `/${locale}${suffix}`;
}

export function languageAlternates(path: string) {
  const bare = stripLocale(path);
  const languages: Record<string, string> = { "x-default": localizeHref(bare, "pt") };
  for (const locale of locales) {
    const href = localizeHref(bare, locale);
    languages[locale === "pt" ? "pt-BR" : locale] = href;
  }
  return languages;
}

export const htmlLang: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en",
  es: "es",
  fr: "fr",
};

export const ogLocale: Record<Locale, string> = {
  pt: "pt_BR",
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
};
