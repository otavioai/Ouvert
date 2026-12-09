import briefingsJson from "@/content/copy/briefings.json";
import enCopy from "@/content/copy/en.json";
import esCopy from "@/content/copy/es.json";
import formJson from "@/content/copy/form.json";
import visibilityJson from "@/content/copy/visibility.json";
import frCopy from "@/content/copy/fr.json";
import identityJson from "@/content/copy/identity.json";
import importConfigJson from "@/content/import-config.json";
import ptCopy from "@/content/copy/pt.json";
import publishJson from "@/content/publish.json";
import referencesJson from "@/content/copy/references.json";
import credentialsPt from "@/content/copy/credentials.json";
import sectorsPt from "@/content/copy/sectors.json";
import notesPt from "@/content/copy/credential-notes.json";
import enPack from "@/content/copy/locales/en.json";
import esPack from "@/content/copy/locales/es.json";
import frPack from "@/content/copy/locales/fr.json";
import estudosJson from "@/content/copy/estudos.json";
import visualsJson from "@/content/copy/visuals.json";
import type { Locale } from "@/content/i18n";
import type {
  Credential,
  FeedBlock,
  FeedFormat,
  FeedItem,
  FeedStatus,
  FeedTheme,
  FormConfig,
  ReferenceItem,
  ReferenceKind,
} from "@/content/types";

export type FeedLocaleDraft = {
  title: string;
  excerpt: string;
  lead: string;
  bodyText: string;
};

export type FeedDraft = {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  lead: string;
  url: string;
  source: string;
  example: boolean;
  hidden: boolean;
  needsManual: boolean;
  image: string;
  format: FeedFormat;
  theme: FeedTheme;
  status: FeedStatus;
  hostFullText: boolean;
  bodyText: string;
  pendingLocales: ("en" | "es" | "fr")[];
  i18n: Record<"en" | "es" | "fr", FeedLocaleDraft>;
};

export type SectorDraft = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  text: string;
  points: string[];
};

export type Notes = {
  vertical: string;
  units: string;
  formation: string;
  languages: string;
  profile: string;
  automation: string;
};

export type SiteDraft = {
  copy: Record<Locale, Record<string, unknown>>;
  identity: typeof identityJson;
  credentials: Record<Locale, Credential[]>;
  notes: Record<Locale, Notes>;
  sectors: Record<Locale, SectorDraft[]>;
  feeds: FeedDraft[];
  references: ReferenceItem[];
  form: FormConfig;
  visibility: {
    deliverables: boolean;
    dataChannel: boolean;
    dataGovernance: boolean;
    fit: boolean;
  };
  visuals: typeof visualsJson;
  publish: { owner: string; repo: string; branch: string };
  importConfig: { rssFeedUrl: string; rssTarget: "estudos" | "briefing" };
};

const themes: FeedTheme[] = ["estrategia", "ia", "financas", "governanca", "setores"];
const kinds: ReferenceKind[] = ["", "experiencia", "executiva", "projeto", "cliente"];

export function bodyToText(body: readonly FeedBlock[] | undefined) {
  if (!body?.length) return "";
  return body.map((block) => (block.kind === "h" ? `# ${block.text}` : block.text)).join("\n\n");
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

function emptyLocale(): FeedLocaleDraft {
  return { title: "", excerpt: "", lead: "", bodyText: "" };
}

function toFeed(item: FeedItem, format: FeedFormat): FeedDraft {
  const i18n = {
    en: emptyLocale(),
    es: emptyLocale(),
    fr: emptyLocale(),
  };
  (["en", "es", "fr"] as const).forEach((locale) => {
    const node = item.i18n?.[locale];
    if (!node) return;
    i18n[locale] = {
      title: node.title || "",
      excerpt: node.excerpt || "",
      lead: node.lead || node.excerpt || "",
      bodyText: bodyToText(node.body),
    };
  });
  return {
    id: item.id,
    title: item.title,
    date: item.date || "",
    excerpt: item.excerpt || "",
    lead: item.lead || item.excerpt || "",
    url: item.url || "",
    source: item.source,
    example: Boolean(item.example),
    hidden: Boolean(item.hidden),
    needsManual: Boolean(item.needsManual),
    image: item.image || "",
    format: item.format || format,
    theme: item.theme && themes.includes(item.theme) ? item.theme : "estrategia",
    status: item.status === "draft" ? "draft" : "published",
    hostFullText: Boolean(item.hostFullText),
    bodyText: bodyToText(item.body),
    pendingLocales: [...(item.pendingLocales || [])],
    i18n,
  };
}

function fromFeed(item: FeedDraft): FeedItem {
  const i18n: NonNullable<FeedItem["i18n"]> = {};
  (["en", "es", "fr"] as const).forEach((locale) => {
    const node = item.i18n[locale];
    const body = textToBody(node.bodyText);
    if (!node.title.trim() && !node.excerpt.trim() && !node.lead.trim() && body.length === 0) return;
    i18n[locale] = {
      title: node.title.trim(),
      excerpt: node.excerpt.trim(),
      lead: node.lead.trim(),
      ...(body.length ? { body } : {}),
    };
  });
  const body = textToBody(item.bodyText);
  return {
    id: item.id.trim() || `item-${Date.now()}`,
    title: item.title.trim(),
    date: item.date.trim(),
    excerpt: item.excerpt.trim() || item.lead.trim(),
    lead: item.lead.trim() || item.excerpt.trim(),
    url: item.url.trim(),
    source: item.source === "substack" ? "substack" : "linkedin",
    example: item.example,
    ...(item.hidden ? { hidden: true } : {}),
    ...(item.needsManual ? { needsManual: true } : {}),
    ...(item.image.trim() ? { image: item.image.trim() } : {}),
    format: item.format,
    theme: item.theme,
    status: item.status,
    hostFullText: item.hostFullText,
    ...(item.pendingLocales.length ? { pendingLocales: item.pendingLocales } : {}),
    ...(body.length ? { body } : {}),
    ...(Object.keys(i18n).length ? { i18n } : {}),
  };
}

export function initialDraft(): SiteDraft {
  return {
    copy: {
      pt: structuredClone(ptCopy) as Record<string, unknown>,
      en: structuredClone(enCopy) as Record<string, unknown>,
      es: structuredClone(esCopy) as Record<string, unknown>,
      fr: structuredClone(frCopy) as Record<string, unknown>,
    },
    identity: structuredClone(identityJson),
    credentials: {
      pt: structuredClone(credentialsPt) as Credential[],
      en: structuredClone(enPack.credentials) as Credential[],
      es: structuredClone(esPack.credentials) as Credential[],
      fr: structuredClone(frPack.credentials) as Credential[],
    },
    notes: {
      pt: structuredClone(notesPt),
      en: structuredClone(enPack.credentialNotes),
      es: structuredClone(esPack.credentialNotes),
      fr: structuredClone(frPack.credentialNotes),
    },
    sectors: {
      pt: structuredClone(sectorsPt) as SectorDraft[],
      en: structuredClone(enPack.sectors) as SectorDraft[],
      es: structuredClone(esPack.sectors) as SectorDraft[],
      fr: structuredClone(frPack.sectors) as SectorDraft[],
    },
    feeds: [
      ...(estudosJson as FeedItem[]).map((item) => toFeed(item, "artigo")),
      ...(briefingsJson as FeedItem[]).map((item) => toFeed(item, "post")),
    ],
    references: structuredClone(referencesJson) as ReferenceItem[],
    form: structuredClone(formJson),
    visibility: structuredClone(visibilityJson),
    visuals: structuredClone(visualsJson),
    publish: {
      owner: publishJson.owner,
      repo: publishJson.repo,
      branch: publishJson.branch,
    },
    importConfig: {
      rssFeedUrl: importConfigJson.rssFeedUrl,
      rssTarget: importConfigJson.rssTarget === "estudos" ? "estudos" : "briefing",
    },
  };
}

function canon(value: unknown) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function filesToWrite(before: SiteDraft, after: SiteDraft) {
  const files: { path: string; text: string }[] = [];
  const push = (path: string, left: unknown, right: unknown) => {
    if (canon(left) !== canon(right)) files.push({ path, text: canon(right) });
  };
  (["pt", "en", "es", "fr"] as const).forEach((locale) => {
    push(`content/copy/${locale}.json`, before.copy[locale], after.copy[locale]);
    push(`content/copy/${locale === "pt" ? "credentials" : `locales/${locale}`}.json`, locale === "pt" ? before.credentials.pt : packOf(before, locale), locale === "pt" ? after.credentials.pt : packOf(after, locale));
  });
  push("content/copy/credential-notes.json", before.notes.pt, after.notes.pt);
  push("content/copy/sectors.json", before.sectors.pt, cleanSectors(after.sectors.pt));
  push("content/copy/identity.json", before.identity, after.identity);
  push("content/copy/references.json", before.references, after.references);
  push("content/copy/form.json", before.form, after.form);
  push("content/copy/visibility.json", before.visibility, after.visibility);
  push("content/copy/visuals.json", before.visuals, after.visuals);
  push("content/import-config.json", before.importConfig, {
    rssFeedUrl: after.importConfig.rssFeedUrl.trim(),
    rssTarget: after.importConfig.rssTarget,
  });
  push("content/publish.json", publishOf(before), publishOf(after));
  const beforeFeeds = splitFeeds(before.feeds);
  const afterFeeds = splitFeeds(after.feeds);
  push("content/copy/estudos.json", beforeFeeds.estudos, afterFeeds.estudos);
  push("content/copy/briefings.json", beforeFeeds.briefings, afterFeeds.briefings);
  return files;
}

function packOf(draft: SiteDraft, locale: "en" | "es" | "fr") {
  const source = locale === "en" ? enPack : locale === "es" ? esPack : frPack;
  return {
    ...source,
    credentials: draft.credentials[locale],
    credentialNotes: draft.notes[locale],
    sectors: cleanSectors(draft.sectors[locale]),
  };
}

function publishOf(draft: SiteDraft) {
  return {
    owner: draft.publish.owner.trim(),
    repo: draft.publish.repo.trim(),
    branch: draft.publish.branch.trim(),
    mediaPath: publishJson.mediaPath,
  };
}

function splitFeeds(items: FeedDraft[]) {
  const saved = items.map(fromFeed);
  return {
    estudos: saved.filter((item) => item.format !== "post"),
    briefings: saved.filter((item) => item.format === "post"),
  };
}

export function validateDraft(draft: SiteDraft) {
  const errors: string[] = [];
  draft.sectors.pt.forEach((item, index) => {
    if (!item.title.trim()) errors.push(`Setor ${index + 1}: falta o título.`);
  });
  draft.feeds.forEach((item, index) => {
    if (!item.title.trim()) errors.push(`Publicação ${index + 1}: falta o título.`);
    if (item.date.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(item.date.trim())) {
      errors.push(`Publicação ${index + 1}: a data precisa ser AAAA-MM-DD.`);
    }
    if (item.url.trim() && !/^https?:\/\//i.test(item.url.trim())) {
      errors.push(`Publicação ${index + 1}: o link precisa começar com http.`);
    }
  });
  draft.references.forEach((item, index) => {
    if (item.authorized && !item.name.trim()) errors.push(`Referência ${index + 1}: falta o nome.`);
    if (!kinds.includes(item.kind)) errors.push(`Referência ${index + 1}: relação inválida.`);
  });
  if (draft.form.endpoint.trim() && !/^https:\/\//i.test(draft.form.endpoint.trim())) {
    errors.push("O endpoint do formulário precisa ser um endereço https.");
  }
  return errors;
}

function cleanSectors(items: SectorDraft[]) {
  return items.map((item) => ({
    ...item,
    id: item.id.trim(),
    title: item.title.trim(),
    image: item.image.trim(),
    imageAlt: item.imageAlt.trim(),
    text: item.text.trim(),
    points: item.points.map((point) => point.trim()).filter(Boolean),
  }));
}

export function emptyReference(): ReferenceItem {
  return {
    id: `ref-${Date.now()}`,
    name: "",
    logo: "",
    kind: "experiencia",
    authorized: false,
  };
}
