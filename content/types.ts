import type { Locale } from "@/content/i18n";

export type FeedSource = "linkedin" | "substack";

export type FeedTheme = "estrategia" | "ia" | "financas" | "governanca" | "setores";
export type FeedFormat = "artigo" | "post";
export type FeedStatus = "draft" | "published";
export type ReferenceKind = "" | "experiencia" | "executiva" | "projeto" | "cliente";

export type ReferenceItem = {
  id: string;
  name: string;
  logo: string;
  kind: ReferenceKind;
  authorized: boolean;
  caption?: string;
  captionI18n?: Partial<Record<"en" | "es" | "fr", string>>;
  /** When false, the public strip keeps only the generic heading. */
  captionConfirmed?: boolean;
};

export type FormConfig = {
  provider: string;
  endpoint: string;
  accessKey: string;
};

export type FeedLocaleText = {
  title?: string;
  excerpt?: string;
  lead?: string;
  body?: readonly FeedBlock[];
};

export type FeedBlock = {
  kind: "p" | "h";
  text: string;
};

export type FeedItem = {
  id: string;
  title: string;
  /** ISO date, YYYY-MM-DD. Empty when the source did not provide one. */
  date: string;
  excerpt: string;
  /** Empty string means the link is still [PENDENTE]. */
  url: string;
  source: FeedSource;
  /** True for seeded placeholders. They must never be presented as published work. */
  example: boolean;
  /** Full text published on the site. The url remains the original. */
  body?: readonly FeedBlock[];
  hidden?: boolean;
  image?: string;
  /** True when automatic import could not read the public page. */
  needsManual?: boolean;
  /** Locales that must stay in Portuguese until a translation is accepted. */
  pendingLocales?: readonly ("en" | "es" | "fr")[];
  i18n?: Partial<Record<Exclude<Locale, "pt">, FeedLocaleText>>;
  format?: FeedFormat;
  theme?: FeedTheme;
  /** Missing status means already published. New imports arrive as draft. */
  status?: FeedStatus;
  /** When true, the site hosts a context page with the full text. */
  hostFullText?: boolean;
  lead?: string;
};

export type Offer = {
  id: string;
  lead: boolean;
  eyebrow: string;
  title: string;
  summary: string;
  forWho: string;
  /** Null renders as [PENDENTE]. Never invent a price. */
  price: string | null;
  term: string | null;
  note?: string;
  includes: readonly string[];
};

export type Credential = {
  id: string;
  value: string;
  label: string;
  detail: string;
};

export type CaseField = {
  label: string;
  value: string;
  pending?: boolean;
};

export type CaseStudy = {
  id: string;
  title: string;
  classification: string;
  fields: readonly CaseField[];
};
