import enCopy from "@/content/copy/en.json";
import esCopy from "@/content/copy/es.json";
import frCopy from "@/content/copy/fr.json";
import enPack from "@/content/copy/locales/en.json";
import esPack from "@/content/copy/locales/es.json";
import frPack from "@/content/copy/locales/fr.json";
import importConfigJson from "@/content/import-config.json";
import briefingsJson from "@/content/copy/briefings.json";
import bookJson from "@/content/copy/book.json";
import casesJson from "@/content/copy/cases.json";
import notesJson from "@/content/copy/credential-notes.json";
import credentialsJson from "@/content/copy/credentials.json";
import estudosJson from "@/content/copy/estudos.json";
import identityJson from "@/content/copy/identity.json";
import offersJson from "@/content/copy/offers.json";
import practicesJson from "@/content/copy/practices.json";
import ptJson from "@/content/copy/pt.json";
import recommendationsJson from "@/content/copy/recommendations.json";
import sectorsJson from "@/content/copy/sectors.json";
import visualsJson from "@/content/copy/visuals.json";
import mediaJson from "@/content/media.json";
import publishJson from "@/content/publish.json";
import type { CaseField, CaseStudy, FeedBlock, FeedItem, Offer } from "@/content/types";
import type { MediaItem } from "@/lib/media";

export type VisualSlot = {
  kind: "image" | "video";
  src: string;
  alt: string;
  altI18n?: Partial<Record<"en" | "es" | "fr", string>>;
};

export type PracticeDraft = {
  id: string;
  index: string;
  title: string;
  text: string;
  image: string;
};

export type SectorDraft = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  text: string;
  points: string[];
};

export type FeedLocaleDraft = {
  title: string;
  excerpt: string;
  bodyText: string;
};

export type FeedDraft = {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  url: string;
  source: "linkedin" | "substack";
  example: boolean;
  hidden: boolean;
  image: string;
  needsManual: boolean;
  pendingLocales: ("en" | "es" | "fr")[];
  body: FeedBlock[];
  bodyText: string;
  bodyEdited: boolean;
  i18n: Record<"en" | "es" | "fr", FeedLocaleDraft>;
};

export type ContentPack = {
  copy: typeof ptJson;
  offers: Offer[];
  practices: PracticeDraft[];
  sectors: SectorDraft[];
  credentials: { id: string; value: string; label: string; detail: string }[];
  credentialNotes: typeof notesJson;
  cases: CaseStudy[];
  book: SiteDraft["book"];
  recommendations: { name: string; url: string; quote: string }[];
};

export type SiteDraft = {
  copy: typeof ptJson;
  identity: typeof identityJson;
  offers: Offer[];
  practices: PracticeDraft[];
  sectors: SectorDraft[];
  credentials: { id: string; value: string; label: string; detail: string }[];
  credentialNotes: typeof notesJson;
  cases: CaseStudy[];
  book: {
    title: string;
    author: string;
    status: string;
    summary: string;
    pending: string[];
  };
  recommendations: { name: string; url: string; quote: string }[];
  estudos: FeedDraft[];
  briefings: FeedDraft[];
  packs: Record<"en" | "es" | "fr", ContentPack>;
  importConfig: { rssFeedUrl: string; rssTarget: "briefing" | "estudos" };
  visuals: {
    homeHero: VisualSlot;
    contatoHero: VisualSlot;
    casosImage: VisualSlot;
    portrait: VisualSlot;
  };
  media: MediaItem[];
  publish: { owner: string; repo: string; branch: string };
};

export type ChangeLine = {
  label: string;
  before: string;
  after: string;
};

const multiline = new Set([
  "lede",
  "byline",
  "description",
  "summary",
  "text",
  "detail",
  "quote",
  "excerpt",
  "body",
  "firmBody",
  "personBody",
  "criterionBody",
  "formLede",
  "practiceLede",
  "sectorLede",
  "atuacaoLede",
  "caseLede",
  "briefLede",
  "studyLede",
  "bookLede",
  "aboutLede",
  "contactLede",
  "earlierLede",
  "exampleNote",
  "curatedNote",
]);

export function isMultiline(key: string) {
  return multiline.has(key) || key.endsWith("Lede") || key.endsWith("Body");
}

export function bodyToText(body: readonly FeedBlock[] | undefined) {
  if (!body?.length) return "";
  return body
    .map((block) => (block.kind === "h" ? `# ${block.text}` : block.text))
    .join("\n\n");
}

export function textToBody(text: string): FeedBlock[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.startsWith("# ")
        ? { kind: "h" as const, text: block.slice(2).trim() }
        : { kind: "p" as const, text: block }
    );
}

function emptyLocaleText(): FeedLocaleDraft {
  return { title: "", excerpt: "", bodyText: "" };
}

function toFeedDraft(item: FeedItem): FeedDraft {
  const i18n = {
    en: emptyLocaleText(),
    es: emptyLocaleText(),
    fr: emptyLocaleText(),
  };
  (["en", "es", "fr"] as const).forEach((locale) => {
    const translated = item.i18n?.[locale];
    if (!translated) return;
    i18n[locale] = {
      title: translated.title || "",
      excerpt: translated.excerpt || "",
      bodyText: bodyToText(translated.body),
    };
  });
  return {
    id: item.id,
    title: item.title,
    date: item.date,
    excerpt: item.excerpt,
    url: item.url,
    source: item.source,
    example: item.example,
    hidden: Boolean(item.hidden),
    image: item.image || "",
    needsManual: Boolean(item.needsManual),
    pendingLocales: [...(item.pendingLocales ?? [])],
    body: item.body ? item.body.map((block) => ({ ...block })) : [],
    bodyText: bodyToText(item.body),
    bodyEdited: false,
    i18n,
  };
}

function localeBody(text: string) {
  const body = textToBody(text);
  return body.length ? body : undefined;
}

function fromFeed(item: FeedDraft): FeedItem {
  const body = item.bodyEdited ? textToBody(item.bodyText) : item.body;
  const i18n: FeedItem["i18n"] = {};
  (["en", "es", "fr"] as const).forEach((locale) => {
    const translated = item.i18n[locale];
    if (!translated.title.trim() && !translated.excerpt.trim() && !translated.bodyText.trim()) return;
    i18n[locale] = {
      title: translated.title.trim(),
      excerpt: translated.excerpt.trim(),
      ...(translated.bodyText.trim() ? { body: localeBody(translated.bodyText) } : {}),
    };
  });
  return {
    id: item.id.trim() || `item-${Date.now()}`,
    title: item.title.trim() || "Sem título",
    date: item.date.trim(),
    excerpt: item.excerpt.trim(),
    url: item.url.trim(),
    source: item.source === "substack" ? "substack" : "linkedin",
    example: item.example,
    ...(item.hidden ? { hidden: true } : {}),
    ...(item.image.trim() ? { image: item.image.trim() } : {}),
    ...(item.needsManual ? { needsManual: true } : {}),
    ...(item.pendingLocales.length ? { pendingLocales: item.pendingLocales } : {}),
    ...(body.length ? { body } : {}),
    ...(Object.keys(i18n).length ? { i18n } : {}),
  };
}

function blankPending(value: string | null) {
  const text = (value ?? "").trim();
  if (!text || text === "[PENDENTE]") return null;
  return text;
}

export function initialDraft(): SiteDraft {
  return {
    copy: structuredClone(ptJson),
    identity: structuredClone(identityJson),
    offers: structuredClone(offersJson) as Offer[],
    practices: structuredClone(practicesJson) as PracticeDraft[],
    sectors: structuredClone(sectorsJson) as SectorDraft[],
    credentials: structuredClone(credentialsJson) as SiteDraft["credentials"],
    credentialNotes: structuredClone(notesJson),
    cases: structuredClone(casesJson) as CaseStudy[],
    book: structuredClone(bookJson) as SiteDraft["book"],
    recommendations: structuredClone(recommendationsJson) as SiteDraft["recommendations"],
    estudos: (estudosJson as FeedItem[]).map(toFeedDraft),
    briefings: (briefingsJson as FeedItem[]).map(toFeedDraft),
    visuals: structuredClone(visualsJson) as SiteDraft["visuals"],
    media: structuredClone(mediaJson.items) as MediaItem[],
    publish: {
      owner: publishJson.owner,
      repo: publishJson.repo,
      branch: publishJson.branch,
    },
    packs: {
      en: packFromJson(enCopy, enPack),
      es: packFromJson(esCopy, esPack),
      fr: packFromJson(frCopy, frPack),
    },
    importConfig: {
      rssFeedUrl: importConfigJson.rssFeedUrl,
      rssTarget: importConfigJson.rssTarget === "estudos" ? "estudos" : "briefing",
    },
  };
}

function packFromJson(
  copy: typeof enCopy,
  pack: typeof enPack
): ContentPack {
  return {
    copy: structuredClone(copy),
    offers: structuredClone(pack.offers) as Offer[],
    practices: structuredClone(pack.practices) as PracticeDraft[],
    sectors: structuredClone(pack.sectors) as SectorDraft[],
    credentials: structuredClone(pack.credentials) as ContentPack["credentials"],
    credentialNotes: structuredClone(pack.credentialNotes),
    cases: structuredClone(pack.cases) as CaseStudy[],
    book: structuredClone(pack.book) as ContentPack["book"],
    recommendations: structuredClone(pack.recommendations) as ContentPack["recommendations"],
  };
}

function savedShape(draft: SiteDraft) {
  return {
    copy: draft.copy,
    identity: draft.identity,
    offers: draft.offers.map((offer, index) => ({
      ...offer,
      lead: index === 0,
      price: blankPending(offer.price),
      term: blankPending(offer.term),
      includes: offer.includes.map((item) => item.trim()).filter(Boolean),
      note: offer.note?.trim() || undefined,
    })),
    practices: draft.practices.map((item) => ({
      ...item,
      image: item.image.trim(),
    })),
    sectors: draft.sectors.map((item) => ({
      ...item,
      image: item.image.trim(),
      points: item.points.map((point) => point.trim()).filter(Boolean),
    })),
    credentials: draft.credentials,
    credentialNotes: draft.credentialNotes,
    cases: draft.cases.map((item) => ({
      ...item,
      fields: item.fields.map((field) => ({
        label: field.label.trim() || "Campo",
        value: field.value,
        ...(field.pending ? { pending: true } : {}),
      })),
    })),
    book: {
      ...draft.book,
      pending: draft.book.pending.map((item) => item.trim()).filter(Boolean),
    },
    recommendations: draft.recommendations,
    estudos: draft.estudos.map(fromFeed),
    briefings: draft.briefings.map(fromFeed),
    visuals: draft.visuals,
    media: { items: draft.media },
    publish: {
      owner: draft.publish.owner.trim(),
      repo: draft.publish.repo.trim(),
      branch: draft.publish.branch.trim(),
      mediaPath: publishJson.mediaPath,
    },
    packs: draft.packs,
    importConfig: {
      rssFeedUrl: draft.importConfig.rssFeedUrl.trim(),
      rssTarget: draft.importConfig.rssTarget,
    },
  };
}

const fileOf = {
  copy: "content/copy/pt.json",
  identity: "content/copy/identity.json",
  offers: "content/copy/offers.json",
  practices: "content/copy/practices.json",
  sectors: "content/copy/sectors.json",
  credentials: "content/copy/credentials.json",
  credentialNotes: "content/copy/credential-notes.json",
  cases: "content/copy/cases.json",
  book: "content/copy/book.json",
  recommendations: "content/copy/recommendations.json",
  estudos: "content/copy/estudos.json",
  briefings: "content/copy/briefings.json",
  visuals: "content/copy/visuals.json",
  media: "content/media.json",
  publish: "content/publish.json",
} as const;

function canon(value: unknown) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function filesToWrite(before: SiteDraft, after: SiteDraft) {
  const left = savedShape(before);
  const right = savedShape(after);
  const files: { path: string; text: string }[] = [];
  (Object.keys(fileOf) as (keyof typeof fileOf)[]).forEach((key) => {
    if (canon(left[key]) !== canon(right[key])) {
      files.push({ path: fileOf[key], text: canon(right[key]) });
    }
  });
  (["en", "es", "fr"] as const).forEach((locale) => {
    const beforePack = left.packs[locale];
    const afterPack = right.packs[locale];
    if (canon(beforePack.copy) !== canon(afterPack.copy)) {
      files.push({ path: `content/copy/${locale}.json`, text: canon(afterPack.copy) });
    }
    const beforeRest = { ...beforePack, copy: undefined };
    const afterRest = { ...afterPack, copy: undefined };
    if (canon(beforeRest) !== canon(afterRest)) {
      const { copy: _copy, ...rest } = afterPack;
      void _copy;
      files.push({ path: `content/copy/locales/${locale}.json`, text: canon(rest) });
    }
  });
  if (canon(left.importConfig) !== canon(right.importConfig)) {
    files.push({ path: "content/import-config.json", text: canon(right.importConfig) });
  }
  return files;
}

export function validateDraft(draft: SiteDraft) {
  const errors: string[] = [];
  const checkFeed = (items: FeedDraft[], page: string) => {
    items.forEach((item, index) => {
      const where = `${page}, item ${index + 1}`;
      if (!item.title.trim()) errors.push(`${where}: falta o título.`);
      if (item.date.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(item.date.trim())) {
        errors.push(`${where}: a data precisa ser AAAA-MM-DD.`);
      }
      if (item.url.trim() && !/^https?:\/\//i.test(item.url.trim())) {
        errors.push(`${where}: o link precisa começar com http:// ou https://.`);
      }
    });
  };
  checkFeed(draft.estudos, "Estudos");
  checkFeed(draft.briefings, "Short briefing");
  (Object.values(draft.visuals) as VisualSlot[]).forEach((slot) => {
    if (slot.src.trim() && slot.kind === "image" && /^https?:\/\//i.test(slot.src) === false && !slot.src.startsWith("/")) {
      errors.push("Endereço de imagem inválido.");
    }
  });
  if (!draft.publish.owner.trim() || !draft.publish.repo.trim() || !draft.publish.branch.trim()) {
    errors.push("Preencha dono, repositório e branch.");
  }
  return errors;
}

const sections: Record<string, string> = {
  home: "Início",
  atuacao: "Atuação",
  casos: "Casos",
  estudos: "Estudos",
  briefings: "Short briefing",
  briefing: "Short briefing",
  livro: "Livro",
  book: "Livro",
  sobre: "Sobre",
  contato: "Contato",
  footer: "Rodapé",
  nav: "Menu",
  identity: "Identidade",
  offers: "Oferta",
  visuals: "Imagem",
  media: "Galeria",
  practices: "Frente",
  sectors: "Setor",
  credentials: "Credencial",
  recommendations: "Recomendação",
};

function labelFor(path: string) {
  const parts = path.split(/[.\s]+/).filter(Boolean);
  const key = parts[parts.length - 1] || path;
  const section = parts.map((part) => sections[part]).find(Boolean);
  const name = labels[key] || key;
  return section ? `${section} — ${name}` : name;
}

function clip(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (!clean) return "—";
  return clean.length > 140 ? `${clean.slice(0, 137)}…` : clean;
}

const labels: Record<string, string> = {
  title: "Título",
  lede: "Texto",
  kicker: "Linha de cima",
  summary: "Resumo",
  price: "Faixa",
  term: "Prazo",
  forWho: "Para quem",
  note: "Nota",
  excerpt: "Resumo",
  url: "Link",
  date: "Data",
  value: "Valor",
  label: "Rótulo",
  detail: "Detalhe",
  text: "Texto",
  image: "Imagem",
  src: "Arquivo",
  alt: "Descrição",
  email: "E-mail",
  base: "Base",
  quote: "Citação",
  name: "Nome",
};

function walk(path: string, before: unknown, after: unknown, out: ChangeLine[]) {
  if (Object.is(before, after)) return;
  if (
    before == null ||
    after == null ||
    typeof before !== "object" ||
    typeof after !== "object"
  ) {
    const left = before == null ? "" : String(before);
    const right = after == null ? "" : String(after);
    if (left !== right) {
      out.push({ label: labelFor(path), before: clip(left), after: clip(right) });
    }
    return;
  }
  if (Array.isArray(before) || Array.isArray(after)) {
    const left = Array.isArray(before) ? before : [];
    const right = Array.isArray(after) ? after : [];
    const length = Math.max(left.length, right.length);
    if (left.length !== right.length && left.every((item) => typeof item === "string")) {
      out.push({
        label: path,
        before: clip(left.join(" · ")),
        after: clip(right.map(String).join(" · ")),
      });
      return;
    }
    for (let index = 0; index < length; index += 1) {
      walk(`${path} ${index + 1}`, left[index], right[index], out);
    }
    return;
  }
  const keys = new Set([
    ...Object.keys(before as object),
    ...Object.keys(after as object),
  ]);
  keys.forEach((key) => {
    if (key === "bodyText" || key === "bodyEdited" || key === "body") return;
    walk(`${path}.${key}`, (before as Record<string, unknown>)[key], (after as Record<string, unknown>)[key], out);
  });
}

export function describeChanges(before: SiteDraft, after: SiteDraft) {
  const left = savedShape(before);
  const right = savedShape(after);
  const out: ChangeLine[] = [];
  walk("site", left, right, out);
  return out.slice(0, 40);
}

export function emptyFeed(kind: "estudo" | "briefing"): FeedDraft {
  return {
    id: `${kind}-${Date.now()}`,
    title: "",
    date: "",
    excerpt: "",
    url: "",
    source: "linkedin",
    example: false,
    hidden: false,
    image: "",
    needsManual: false,
    pendingLocales: [],
    body: [],
    bodyText: "",
    bodyEdited: true,
    i18n: {
      en: { title: "", excerpt: "", bodyText: "" },
      es: { title: "", excerpt: "", bodyText: "" },
      fr: { title: "", excerpt: "", bodyText: "" },
    },
  };
}

export function emptyCaseField(): CaseField {
  return { label: "", value: "[PENDENTE]", pending: true };
}

export const editorPages = [
  { id: "inicio", label: "Início" },
  { id: "atuacao", label: "Atuação" },
  { id: "casos", label: "Casos" },
  { id: "estudos", label: "Estudos" },
  { id: "briefing", label: "Short briefing" },
  { id: "livro", label: "Livro" },
  { id: "sobre", label: "Sobre" },
  { id: "contato", label: "Contato" },
  { id: "rodape", label: "Menu e rodapé" },
] as const;

export type EditorPageId = (typeof editorPages)[number]["id"];
