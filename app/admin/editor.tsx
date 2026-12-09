"use client";

import { useMemo, useState } from "react";

import { LinkedInPanel } from "@/app/admin/linkedin-panel";
import type { Locale } from "@/content/i18n";
import type { FeedFormat, FeedStatus, FeedTheme, ReferenceKind } from "@/content/types";
import { commitGithubChanges, findPagesRun } from "@/lib/github-publish";
import {
  emptyReference,
  filesToWrite,
  initialDraft,
  validateDraft,
  type FeedDraft,
  type SectorDraft,
  type SiteDraft,
} from "@/lib/site-draft";

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none focus:border-foreground";

const pages = [
  ["inicio", "Início", ["home"]],
  ["pratica", "O que resolvemos", ["practice"]],
  ["diagnostico", "Diagnóstico", ["diagnosis", "diagnosisPage", "faq"]],
  ["metodo", "Como trabalhamos", ["method"]],
  ["reservado", "Ainda não publicado", ["governance", "fit"]],
  ["ideias", "Ideias", ["ideas", "ideasUi", "themes", "formats"]],
  ["sobre", "Sobre", ["about", "relations"]],
  ["contato", "Conversar", ["contact"]],
  ["menu", "Menu e SEO", ["nav", "footer", "meta", "a11y", "common", "notFound"]],
  ["publicacoes", "Publicações", []],
  ["setores", "Setores", []],
  ["referencias", "Referências", []],
  ["formulario", "Formulário", []],
] as const;

type PageId = (typeof pages)[number][0];

const themes: FeedTheme[] = ["estrategia", "ia", "financas", "governanca", "setores"];
const themeLabel: Record<FeedTheme, string> = {
  estrategia: "Estratégia",
  ia: "IA e operações",
  financas: "Finanças",
  governanca: "Governança",
  setores: "Setores",
};

export function Editor() {
  const [page, setPage] = useState<PageId>("inicio");
  const [editLocale, setEditLocale] = useState<Locale>("pt");
  const [origin, setOrigin] = useState(initialDraft);
  const [draft, setDraft] = useState(initialDraft);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [runUrl, setRunUrl] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedFilter, setFeedFilter] = useState<"draft" | "published" | "all">("draft");
  const changes = useMemo(() => filesToWrite(origin, draft).length, [origin, draft]);
  const current = pages.find((item) => item[0] === page) ?? pages[0];

  function setCopy(next: Record<string, unknown>) {
    setDraft((value) => ({
      ...value,
      copy: { ...value.copy, [editLocale]: next },
    }));
  }

  async function onSave() {
    const errors = validateDraft(draft);
    if (!token.trim()) {
      setStatus("Informe o token do GitHub para publicar.");
      return;
    }
    if (errors.length) {
      setStatus(errors[0]);
      return;
    }
    setBusy(true);
    setStatus("Salvando…");
    setRunUrl("");
    try {
      const textFiles = filesToWrite(origin, draft);
      if (textFiles.length === 0) {
        setStatus("Nada mudou para publicar.");
        setBusy(false);
        return;
      }
      const target = {
        owner: draft.publish.owner.trim(),
        repo: draft.publish.repo.trim(),
        branch: draft.publish.branch.trim(),
      };
      const committed = await commitGithubChanges({
        target,
        token: token.trim(),
        message: "Atualiza textos e mídia do site",
        changes: textFiles.map((file) => ({ path: file.path, text: file.text })),
      });
      const saved = structuredClone(draft);
      setDraft(saved);
      setOrigin(structuredClone(saved));
      setCommitUrl(committed.url);
      setStatus("Publicado. A reconstrução do site está em andamento.");
      const workflow = `https://github.com/${target.owner}/${target.repo}/actions/workflows/pages.yml`;
      setRunUrl(workflow);
      for (let attempt = 0; attempt < 6; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        try {
          const run = await findPagesRun({ target, token: token.trim(), sha: committed.sha });
          if (run?.url) {
            setRunUrl(run.url);
            setStatus(
              run.status === "completed" && run.conclusion === "success"
                ? "Publicado. O site no ar já foi reconstruído."
                : run.status === "completed"
                  ? "Publicado. A reconstrução terminou com erro. Veja o link do Actions."
                  : "Publicado. Reconstrução em andamento."
            );
            break;
          }
        } catch {
          setStatus("Publicado. O token não leu o Actions; o link abaixo abre o workflow.");
          break;
        }
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível publicar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16">
      <p className="kicker text-signal">Atualização</p>
      <h1 className="type-display mt-4 text-4xl">Editar o site</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Textos nos quatro idiomas, publicações, referências e o formulário. Publicar grava no branch main e o GitHub reconstrói o site.
      </p>
      <aside className="mt-8 border border-border p-5">
        <h2 className="text-xl">Token do GitHub</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Token pessoal fino, só para {draft.publish.owner}/{draft.publish.repo}. Repository access: esse repositório. Permissions: Contents, Read and write. Actions, Read, para ver a reconstrução. O token fica só neste navegador.
        </p>
        <a
          href="https://github.com/settings/personal-access-tokens/new"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex text-sm text-signal underline decoration-signal/40 underline-offset-4"
        >
          Criar o token
        </a>
        <label className="kicker mt-6 block text-steel" htmlFor="token">
          Token
        </label>
        <input id="token" type="password" autoComplete="off" value={token} onChange={(event) => setToken(event.target.value)} className={fieldClass} />
      </aside>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Idioma">
        {(["pt", "en", "es", "fr"] as const).map((locale) => (
          <button key={locale} type="button" aria-pressed={editLocale === locale} onClick={() => setEditLocale(locale)} className={tab(editLocale === locale)}>
            {locale.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {pages.map((item) => (
          <button key={item[0]} type="button" aria-pressed={page === item[0]} onClick={() => setPage(item[0])} className={tab(page === item[0])}>
            {item[1]}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-8">
        {current[2].map((section) => (
          <fieldset key={section} className="grid gap-4 border border-border p-5">
            <legend className="px-2 font-mono text-[11px] tracking-[0.14em] text-steel uppercase">{section}</legend>
            <CopyTree
              value={(draft.copy[editLocale] as Record<string, unknown>)[section]}
              onChange={(next) => {
                const copy = { ...(draft.copy[editLocale] as Record<string, unknown>), [section]: next };
                setCopy(copy);
              }}
            />
          </fieldset>
        ))}
        {page === "sobre" ? (
          <CredentialsEditor draft={draft} locale={editLocale} onChange={setDraft} />
        ) : null}
        {page === "publicacoes" ? (
          <FeedsEditor
            draft={draft}
            locale={editLocale}
            filter={feedFilter}
            onFilter={setFeedFilter}
            onChange={setDraft}
          />
        ) : null}
        {page === "diagnostico" || page === "reservado" ? (
          <FlagsEditor draft={draft} onChange={setDraft} />
        ) : null}
        {page === "setores" ? <SectorsEditor draft={draft} locale={editLocale} onChange={setDraft} /> : null}
        {page === "referencias" ? (
          <ReferencesEditor draft={draft} locale={editLocale} onChange={setDraft} />
        ) : null}
        {page === "formulario" ? <FormEditor draft={draft} onChange={setDraft} /> : null}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button type="button" disabled={busy} onClick={onSave} className="inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase disabled:opacity-60">
          {busy ? "Salvando…" : "Publicar"}
        </button>
        <p className="text-sm text-muted-foreground">{changes === 0 ? "Nenhuma alteração." : `${changes} arquivo(s) para gravar.`}</p>
      </div>
      {status ? <p className="mt-4 text-sm text-foreground" role="status">{status}</p> : null}
      {commitUrl ? (
        <a className="mt-3 inline-flex text-sm text-signal underline underline-offset-4" href={commitUrl}>
          Ver o commit
        </a>
      ) : null}
      {runUrl ? (
        <a className="mt-3 ml-4 inline-flex text-sm text-signal underline underline-offset-4" href={runUrl}>
          Ver a reconstrução
        </a>
      ) : null}
      {page === "publicacoes" ? (
        <div className="mt-12">
          <LinkedInPanel token={token} owner={draft.publish.owner} repo={draft.publish.repo} branch={draft.publish.branch} />
        </div>
      ) : null}
    </section>
  );
}

function tab(on: boolean) {
  return on
    ? "min-h-11 border border-signal px-3 font-mono text-[11px] tracking-[0.14em] text-signal uppercase"
    : "min-h-11 border border-border px-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase";
}

function CopyTree({ value, onChange }: { value: unknown; onChange: (next: unknown) => void }) {
  if (typeof value === "string") {
    const long = value.length > 80 || value.includes("\n");
    return long ? (
      <textarea value={value} rows={4} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
    ) : (
      <input value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
    );
  }
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return (
      <textarea
        value={value.join("\n")}
        rows={Math.min(8, Math.max(3, value.length + 1))}
        onChange={(event) => onChange(event.target.value.split("\n"))}
        className={fieldClass}
      />
    );
  }
  if (Array.isArray(value)) {
    return (
      <div className="grid gap-4">
        {value.map((item, index) => (
          <div key={index} className="border border-border p-4">
            <CopyTree
              value={item}
              onChange={(next) => onChange(value.map((entry, entryIndex) => (entryIndex === index ? next : entry)))}
            />
          </div>
        ))}
      </div>
    );
  }
  if (value && typeof value === "object") {
    return (
      <div className="grid gap-4">
        {Object.entries(value as Record<string, unknown>).map(([key, child]) => (
          <label key={key} className="block">
            <span className="kicker text-steel">{key}</span>
            <CopyTree
              value={child}
              onChange={(next) => onChange({ ...(value as Record<string, unknown>), [key]: next })}
            />
          </label>
        ))}
      </div>
    );
  }
  return null;
}

function CredentialsEditor({
  draft,
  locale,
  onChange,
}: {
  draft: SiteDraft;
  locale: Locale;
  onChange: (next: SiteDraft) => void;
}) {
  const notes = draft.notes[locale];
  return (
    <fieldset className="grid gap-4 border border-border p-5">
      <legend className="px-2 font-mono text-[11px] tracking-[0.14em] text-steel uppercase">Credenciais</legend>
      {draft.credentials[locale].map((item, index) => (
        <div key={item.id} className="grid gap-3 border border-border p-4">
          {(["value", "label", "detail"] as const).map((key) => (
            <label key={key} className="block">
              <span className="kicker text-steel">{key}</span>
              <input
                value={item[key]}
                onChange={(event) => {
                  const credentials = draft.credentials[locale].map((entry, entryIndex) =>
                    entryIndex === index ? { ...entry, [key]: event.target.value } : entry
                  );
                  onChange({ ...draft, credentials: { ...draft.credentials, [locale]: credentials } });
                }}
                className={fieldClass}
              />
            </label>
          ))}
        </div>
      ))}
      {(Object.keys(notes) as (keyof typeof notes)[]).map((key) => (
        <label key={key} className="block">
          <span className="kicker text-steel">{key}</span>
          <textarea
            value={notes[key]}
            rows={3}
            onChange={(event) =>
              onChange({
                ...draft,
                notes: { ...draft.notes, [locale]: { ...notes, [key]: event.target.value } },
              })
            }
            className={fieldClass}
          />
        </label>
      ))}
      <label className="block">
        <span className="kicker text-steel">Telefone</span>
        <input
          value={draft.identity.phone}
          onChange={(event) => onChange({ ...draft, identity: { ...draft.identity, phone: event.target.value } })}
          className={fieldClass}
        />
      </label>
      <label className="block">
        <span className="kicker text-steel">WhatsApp</span>
        <input
          value={draft.identity.whatsapp}
          onChange={(event) => onChange({ ...draft, identity: { ...draft.identity, whatsapp: event.target.value } })}
          className={fieldClass}
        />
      </label>
      <p className="text-sm text-muted-foreground">Telefone, WhatsApp e retrato só aparecem no site quando o campo tem conteúdo. Texto com [PENDENTE] fica oculto.</p>
    </fieldset>
  );
}

function FeedsEditor({
  draft,
  locale,
  filter,
  onFilter,
  onChange,
}: {
  draft: SiteDraft;
  locale: Locale;
  filter: "draft" | "published" | "all";
  onFilter: (value: "draft" | "published" | "all") => void;
  onChange: (next: SiteDraft) => void;
}) {
  const visible = draft.feeds.filter((item) => filter === "all" || item.status === filter);
  function patch(id: string, next: Partial<FeedDraft>) {
    onChange({
      ...draft,
      feeds: draft.feeds.map((item) => (item.id === id ? { ...item, ...next } : item)),
    });
  }
  function patchLocale(id: string, key: keyof FeedDraft["i18n"]["en"], value: string) {
    if (locale === "pt") return;
    onChange({
      ...draft,
      feeds: draft.feeds.map((item) =>
        item.id === id ? { ...item, i18n: { ...item.i18n, [locale]: { ...item.i18n[locale], [key]: value } } } : item
      ),
    });
  }
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {(["draft", "published", "all"] as const).map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => onFilter(item)} className={tab(filter === item)}>
            {item === "draft" ? "Rascunhos" : item === "published" ? "Publicados" : "Todos"}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Item importado entra como rascunho. Ele só vai para o site depois de Aprovar e publicar. Os textos completos ficam nos dados. A página no site só nasce se “hospedar texto completo” estiver ligado.
      </p>
      {visible.map((item) => {
        const translated = locale === "pt" ? null : item.i18n[locale];
        return (
          <article key={item.id} className="grid gap-3 border border-border p-4">
            <p className="font-mono text-[11px] tracking-[0.14em] text-steel uppercase">
              {item.status === "draft" ? "Rascunho" : "Publicado"} · {item.format} · {item.date || "sem data"}
            </p>
            <label className="block">
              <span className="kicker text-steel">Título</span>
              <input
                value={translated ? translated.title : item.title}
                onChange={(event) =>
                  translated ? patchLocale(item.id, "title", event.target.value) : patch(item.id, { title: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className="kicker text-steel">Trecho</span>
              <textarea
                value={translated ? translated.lead : item.lead}
                rows={3}
                onChange={(event) =>
                  translated
                    ? patchLocale(item.id, "lead", event.target.value)
                    : patch(item.id, { lead: event.target.value, excerpt: event.target.value })
                }
                className={fieldClass}
              />
            </label>
            {locale === "pt" ? (
              <>
                <label className="block">
                  <span className="kicker text-steel">Link do LinkedIn</span>
                  <input value={item.url} onChange={(event) => patch(item.id, { url: event.target.value })} className={fieldClass} />
                </label>
                <label className="block">
                  <span className="kicker text-steel">Data</span>
                  <input value={item.date} onChange={(event) => patch(item.id, { date: event.target.value })} className={fieldClass} />
                </label>
                <label className="block">
                  <span className="kicker text-steel">Tema</span>
                  <select value={item.theme} onChange={(event) => patch(item.id, { theme: event.target.value as FeedTheme })} className={fieldClass}>
                    {themes.map((theme) => (
                      <option key={theme} value={theme}>
                        {themeLabel[theme]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="kicker text-steel">Formato</span>
                  <select value={item.format} onChange={(event) => patch(item.id, { format: event.target.value as FeedFormat })} className={fieldClass}>
                    <option value="artigo">Artigo</option>
                    <option value="post">Post</option>
                  </select>
                </label>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={item.hostFullText}
                    onChange={(event) => patch(item.id, { hostFullText: event.target.checked })}
                  />
                  Hospedar texto completo
                </label>
                <label className="block">
                  <span className="kicker text-steel">Corpo (só vai ao ar se a opção acima estiver ligada)</span>
                  <textarea value={item.bodyText} rows={6} onChange={(event) => patch(item.id, { bodyText: event.target.value })} className={fieldClass} />
                </label>
                <div className="flex flex-wrap gap-2">
                  {item.status === "draft" ? (
                    <button type="button" className={tab(true)} onClick={() => patch(item.id, { status: "published" as FeedStatus })}>
                      Aprovar e publicar
                    </button>
                  ) : (
                    <button type="button" className={tab(false)} onClick={() => patch(item.id, { status: "draft" })}>
                      Voltar para rascunho
                    </button>
                  )}
                  <button type="button" className={tab(false)} onClick={() => patch(item.id, { hidden: !item.hidden })}>
                    {item.hidden ? "Reexibir" : "Ocultar"}
                  </button>
                  <button
                    type="button"
                    className={tab(item.pendingLocales.includes("en"))}
                    onClick={() => {
                      const has = item.pendingLocales.includes("en");
                      const pendingLocales = has
                        ? item.pendingLocales.filter((code) => code === "en" ? false : true)
                        : (["en", "es", "fr"] as const);
                      patch(item.id, { pendingLocales: has ? [] : [...pendingLocales] });
                    }}
                  >
                    Marcar que falta tradução
                  </button>
                </div>
              </>
            ) : (
              <label className="block">
                <span className="kicker text-steel">Corpo traduzido</span>
                <textarea value={translated?.bodyText || ""} rows={6} onChange={(event) => patchLocale(item.id, "bodyText", event.target.value)} className={fieldClass} />
              </label>
            )}
          </article>
        );
      })}
    </div>
  );
}

function FlagsEditor({
  draft,
  onChange,
}: {
  draft: SiteDraft;
  onChange: (next: SiteDraft) => void;
}) {
  const flags: { key: keyof SiteDraft["visibility"]; label: string }[] = [
    { key: "deliverables", label: "Publicar as entregas do diagnóstico" },
    { key: "dataChannel", label: "Publicar o canal de envio dos documentos" },
    { key: "dataGovernance", label: "Publicar acesso, armazenamento, IA, treinamento, retenção e descarte" },
    { key: "fit", label: "Publicar quando o trabalho cabe e quando não cabe" },
  ];
  return (
    <fieldset className="grid gap-3 border border-border p-5">
      <legend className="px-2 font-mono text-[11px] tracking-[0.14em] text-steel uppercase">Publicar</legend>
      {flags.map((flag) => (
        <label key={flag.key} className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={draft.visibility[flag.key]}
            onChange={(event) =>
              onChange({ ...draft, visibility: { ...draft.visibility, [flag.key]: event.target.checked } })
            }
          />
          {flag.label}
        </label>
      ))}
    </fieldset>
  );
}

function SectorsEditor({
  draft,
  locale,
  onChange,
}: {
  draft: SiteDraft;
  locale: Locale;
  onChange: (next: SiteDraft) => void;
}) {
  const items = draft.sectors[locale];
  function patch(index: number, next: Partial<SectorDraft>) {
    onChange({
      ...draft,
      sectors: {
        ...draft.sectors,
        [locale]: items.map((item, entry) => (entry === index ? { ...item, ...next } : item)),
      },
    });
  }
  return (
    <div className="grid gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Cada cartão descreve o tipo de desafio naquele setor. Sem caso, sem resultado publicado, sem nome ou logo de cliente.
      </p>
      {items.map((item, index) => (
        <article key={item.id || index} className="grid gap-3 border border-border p-4">
          <label className="block">
            <span className="kicker text-steel">Título</span>
            <input value={item.title} onChange={(event) => patch(index, { title: event.target.value })} className={fieldClass} />
          </label>
          <label className="block">
            <span className="kicker text-steel">Texto</span>
            <textarea value={item.text} rows={3} onChange={(event) => patch(index, { text: event.target.value })} className={fieldClass} />
          </label>
          <label className="block">
            <span className="kicker text-steel">Pontos (um por linha)</span>
            <textarea
              value={item.points.join("\n")}
              rows={4}
              onChange={(event) => patch(index, { points: event.target.value.split("\n") })}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="kicker text-steel">Imagem</span>
            <input value={item.image} onChange={(event) => patch(index, { image: event.target.value })} className={fieldClass} />
          </label>
          <label className="block">
            <span className="kicker text-steel">Texto alternativo</span>
            <input value={item.imageAlt} onChange={(event) => patch(index, { imageAlt: event.target.value })} className={fieldClass} />
          </label>
        </article>
      ))}
    </div>
  );
}

function ReferencesEditor({
  draft,
  locale,
  onChange,
}: {
  draft: SiteDraft;
  locale: Locale;
  onChange: (next: SiteDraft) => void;
}) {
  const experience = (draft.copy[locale] as { experience: { heading: string } }).experience;
  return (
    <div className="grid gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        A faixa mostra o nome e, se a legenda estiver marcada para publicar, a relação daquele nome. Sem logo, sem resultado e sem tom de endosso. Safra e Panamby Capital não são descritos como clientes.
      </p>
      <label className="block">
        <span className="kicker text-steel">Título da faixa ({locale.toUpperCase()})</span>
        <input
          value={experience.heading}
          onChange={(event) => {
            const copy = draft.copy[locale] as { experience: { heading: string } };
            onChange({
              ...draft,
              copy: {
                ...draft.copy,
                [locale]: { ...copy, experience: { ...copy.experience, heading: event.target.value } },
              },
            });
          }}
          className={fieldClass}
        />
      </label>
      {draft.references.map((item, index) => (
        <article key={item.id} className="grid gap-3 border border-border p-4">
          <label className="block">
            <span className="kicker text-steel">Nome</span>
            <input
              value={item.name}
              onChange={(event) => updateRef(draft, onChange, index, { name: event.target.value })}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="kicker text-steel">Legenda ({locale.toUpperCase()})</span>
            <input
              value={locale === "pt" ? item.caption || "" : item.captionI18n?.[locale] || ""}
              onChange={(event) => {
                const value = event.target.value;
                if (locale === "pt") updateRef(draft, onChange, index, { caption: value });
                else updateRef(draft, onChange, index, { captionI18n: { ...item.captionI18n, [locale]: value } });
              }}
              className={fieldClass}
            />
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(item.captionConfirmed)}
              onChange={(event) => updateRef(draft, onChange, index, { captionConfirmed: event.target.checked })}
            />
            Publicar a legenda deste nome
          </label>
          <label className="block">
            <span className="kicker text-steel">Logo (não aparece na faixa)</span>
            <input
              value={item.logo}
              onChange={(event) => updateRef(draft, onChange, index, { logo: event.target.value })}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="kicker text-steel">Relação</span>
            <select
              value={item.kind}
              onChange={(event) => updateRef(draft, onChange, index, { kind: event.target.value as ReferenceKind })}
              className={fieldClass}
            >
              <option value="">Ainda não classificado</option>
              <option value="experiencia">Experiência profissional</option>
              <option value="executiva">Atuação executiva</option>
              <option value="projeto">Projeto</option>
              <option value="cliente">Cliente (consultoria)</option>
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={item.authorized}
              onChange={(event) => updateRef(draft, onChange, index, { authorized: event.target.checked })}
            />
            Autorizado para aparecer no site
          </label>
          <button
            type="button"
            className={tab(false)}
            onClick={() => onChange({ ...draft, references: draft.references.filter((_, entry) => entry !== index) })}
          >
            Remover
          </button>
        </article>
      ))}
      <button type="button" className={tab(true)} onClick={() => onChange({ ...draft, references: [...draft.references, emptyReference()] })}>
        Adicionar referência
      </button>
    </div>
  );
}

function updateRef(
  draft: SiteDraft,
  onChange: (next: SiteDraft) => void,
  index: number,
  patch: Partial<SiteDraft["references"][number]>
) {
  onChange({
    ...draft,
    references: draft.references.map((item, entry) => (entry === index ? { ...item, ...patch } : item)),
  });
}

function FormEditor({ draft, onChange }: { draft: SiteDraft; onChange: (next: SiteDraft) => void }) {
  return (
    <fieldset className="grid gap-4 border border-border p-5">
      <legend className="px-2 font-mono text-[11px] tracking-[0.14em] text-steel uppercase">Envio</legend>
      <p className="text-sm leading-relaxed text-muted-foreground">
        O site não tem servidor. Crie uma conta no Formspree, no FormSubmit ou no Web3Forms e cole aqui o endpoint https. No Web3Forms, cole também a access key. Enquanto o endpoint estiver vazio, o visitante vê o e-mail.
      </p>
      <label className="block">
        <span className="kicker text-steel">Provedor (anotação)</span>
        <input
          value={draft.form.provider}
          onChange={(event) => onChange({ ...draft, form: { ...draft.form, provider: event.target.value } })}
          className={fieldClass}
        />
      </label>
      <label className="block">
        <span className="kicker text-steel">Endpoint</span>
        <input
          value={draft.form.endpoint}
          onChange={(event) => onChange({ ...draft, form: { ...draft.form, endpoint: event.target.value } })}
          className={fieldClass}
        />
      </label>
      <label className="block">
        <span className="kicker text-steel">Access key (Web3Forms)</span>
        <input
          value={draft.form.accessKey}
          onChange={(event) => onChange({ ...draft, form: { ...draft.form, accessKey: event.target.value } })}
          className={fieldClass}
        />
      </label>
      <label className="block">
        <span className="kicker text-steel">RSS do importador</span>
        <input
          value={draft.importConfig.rssFeedUrl}
          onChange={(event) => onChange({ ...draft, importConfig: { ...draft.importConfig, rssFeedUrl: event.target.value } })}
          className={fieldClass}
        />
      </label>
    </fieldset>
  );
}
