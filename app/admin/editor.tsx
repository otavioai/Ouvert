"use client";

import { useMemo, useState } from "react";

import publishConfig from "@/content/publish.json";
import type { CaseField, Offer } from "@/content/types";
import {
  bytesToBase64,
  commitGithubChanges,
  findPagesRun,
} from "@/lib/github-publish";
import type { MediaItem } from "@/lib/media";
import {
  describeChanges,
  editorPages,
  emptyCaseField,
  emptyFeed,
  filesToWrite,
  initialDraft,
  isMultiline,
  textToBody,
  validateDraft,
  type EditorPageId,
  type FeedDraft,
  type SiteDraft,
  type VisualSlot,
} from "@/lib/site-draft";

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground";


function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
}

function mediaPath(name: string) {
  return `public/media/${Date.now()}-${safeName(name) || "arquivo"}`;
}

function Field({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="mt-5 block">
      <span className="kicker text-steel">{label}</span>
      {multiline ? (
        <textarea
          rows={4}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      )}
    </label>
  );
}

function CopyGroup({
  title,
  fields,
  values,
  onChange,
}: {
  title: string;
  fields: readonly (readonly [string, string])[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <section className="mt-8 border border-border p-5">
      <h2 className="text-xl font-medium tracking-[-0.02em]">{title}</h2>
      {fields.map(([key, label]) => (
        <Field
          key={key}
          label={label}
          value={values[key] ?? ""}
          multiline={isMultiline(key)}
          onChange={(value) => onChange(key, value)}
        />
      ))}
    </section>
  );
}

function SlotEditor({
  label,
  slot,
  file,
  onChange,
  onFile,
}: {
  label: string;
  slot: VisualSlot;
  file?: File;
  onChange: (slot: VisualSlot) => void;
  onFile: (file: File | null) => void;
}) {
  const preview = file ? URL.createObjectURL(file) : slot.src;
  return (
    <div className="mt-5 border border-border p-4">
      <p className="kicker text-steel">{label}</p>
      {preview && slot.kind !== "video" && !file?.type.startsWith("video/") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="mt-3 max-h-40 w-full object-cover" />
      ) : (
        <p className="mt-3 break-all text-sm text-muted-foreground">{file?.name || slot.src || "Sem arquivo"}</p>
      )}
      <label className="kicker mt-4 block text-steel">
        Trocar arquivo
        <input
          type="file"
          accept="image/*,video/mp4,video/webm"
          className="mt-2 block w-full text-sm"
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
      </label>
      <Field
        label="Ou endereço de imagem ou vídeo"
        value={slot.src}
        onChange={(src) =>
          onChange({
            ...slot,
            src,
            kind: /youtu\.?be|vimeo|\.mp4($|\?)|\.webm($|\?)/i.test(src) ? "video" : "image",
          })
        }
      />
      <Field label="Descrição" value={slot.alt} onChange={(alt) => onChange({ ...slot, alt })} />
    </div>
  );
}

function Lines({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  return (
    <div className="mt-5">
      <p className="kicker text-steel">{label}</p>
      {items.map((item, index) => (
        <div key={`${label}-${index}`} className="mt-2 flex gap-2">
          <input
            value={item}
            onChange={(event) =>
              onChange(items.map((entry, entryIndex) => (entryIndex === index ? event.target.value : entry)))
            }
            className={`${fieldClass} mt-0`}
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, entryIndex) => entryIndex !== index))}
            className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
          >
            Remover
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="mt-3 font-mono text-[11px] tracking-[0.12em] text-signal uppercase"
      >
        Adicionar linha
      </button>
    </div>
  );
}

const homeFields = [
  ["index", "Índice"],
  ["kicker", "Linha de cima"],
  ["title", "Título"],
  ["offer", "Nome da oferta"],
  ["lede", "Texto principal"],
  ["byline", "Linha de baixo"],
  ["ctaAtuacao", "Botão da atuação"],
  ["ctaContato", "Botão de contato"],
  ["practiceEyebrow", "Frentes — linha de cima"],
  ["practiceTitle", "Frentes — título"],
  ["practiceLede", "Frentes — texto"],
  ["sectorEyebrow", "Setores — linha de cima"],
  ["sectorTitle", "Setores — título"],
  ["sectorLede", "Setores — texto"],
  ["sectorLabel", "Rótulo do setor"],
  ["credEyebrow", "Credencial — linha de cima"],
  ["credTitle", "Credencial — título"],
  ["atuacaoEyebrow", "Atuação — índice"],
  ["atuacaoTitle", "Atuação — título"],
  ["atuacaoLede", "Atuação — texto"],
  ["atuacaoLink", "Botão da atuação"],
  ["caseEyebrow", "Caso — índice"],
  ["caseTitle", "Caso — título"],
  ["caseLede", "Caso — texto"],
  ["caseLink", "Botão do caso"],
  ["studyEyebrow", "Estudos — índice"],
  ["studyTitle", "Estudos — título"],
  ["studyLede", "Estudos — texto"],
  ["studyLink", "Botão dos estudos"],
  ["briefEyebrow", "Briefing — índice"],
  ["briefTitle", "Briefing — título"],
  ["briefLede", "Briefing — texto"],
  ["briefLink", "Botão do briefing"],
  ["bookEyebrow", "Livro — índice"],
  ["bookLede", "Livro — texto"],
  ["bookLink", "Botão do livro"],
  ["aboutEyebrow", "Sobre — índice"],
  ["aboutTitle", "Sobre — título"],
  ["aboutLede", "Sobre — texto"],
  ["aboutLink", "Botão sobre"],
  ["contactEyebrow", "Contato — índice"],
  ["contactTitle", "Contato — título"],
  ["contactLede", "Contato — texto"],
  ["contactLink", "Botão do contato"],
] as const;

export function Editor() {
  const [page, setPage] = useState<EditorPageId>("inicio");
  const [origin, setOrigin] = useState(initialDraft);
  const [draft, setDraft] = useState(initialDraft);
  const [token, setToken] = useState("");
  const [files, setFiles] = useState<Record<string, File>>({});
  const [status, setStatus] = useState("");
  const [runUrl, setRunUrl] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const changes = useMemo(() => describeChanges(origin, draft), [origin, draft]);

  function patchCopy(section: string, key: string, value: string) {
    setDraft((current) => {
      const copy = current.copy as unknown as Record<string, Record<string, string>>;
      return {
        ...current,
        copy: {
          ...current.copy,
          [section]: { ...copy[section], [key]: value },
        },
      } as SiteDraft;
    });
  }

  async function onSave() {
    const errors = validateDraft(draft);
    if (!githubTokenReady()) return;
    if (errors.length) {
      setStatus(errors[0]);
      return;
    }
    setBusy(true);
    setStatus("Salvando…");
    setRunUrl("");
    try {
      const next: SiteDraft = structuredClone(draft);
      const binaries: { path: string; base64: string }[] = [];
      for (const [key, file] of Object.entries(files)) {
        if (file.size > 20 * 1024 * 1024) {
          throw new Error("Arquivo acima de 20 MB. Use um link de vídeo.");
        }
        const path = mediaPath(file.name);
        const src = `/${path.replace(/^public\//, "")}`;
        const base64 = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
        binaries.push({ path, base64 });
        const kind = file.type.startsWith("video/") ? "video" : "image";
        applyFileTarget(next, key, src, kind);
      }
      const textFiles = filesToWrite(origin, next);
      if (textFiles.length === 0 && binaries.length === 0) {
        setStatus("Nada mudou para publicar.");
        setBusy(false);
        return;
      }
      const target = {
        owner: next.publish.owner.trim(),
        repo: next.publish.repo.trim(),
        branch: next.publish.branch.trim(),
      };
      const committed = await commitGithubChanges({
        target,
        token: token.trim(),
        message: "Atualiza textos e mídia do site",
        changes: [
          ...textFiles.map((file) => ({ path: file.path, text: file.text })),
          ...binaries,
        ],
      });
      const saved = structuredClone(next);
      setDraft(saved);
      setOrigin(structuredClone(saved));
      setFiles({});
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
            if (run.status === "completed" && run.conclusion === "success") {
              setStatus("Publicado. O site no ar já foi reconstruído.");
            } else if (run.status === "completed") {
              setStatus("Publicado. A reconstrução terminou com erro. Veja o link do Actions.");
            } else {
              setStatus("Publicado. Reconstrução em andamento.");
            }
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

  function githubTokenReady() {
    if (!token.trim()) {
      setStatus("Informe o token do GitHub para publicar.");
      return false;
    }
    return true;
  }

  const copy = draft.copy as unknown as Record<string, Record<string, string>>;

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16">
      <p className="kicker text-signal">Atualização</p>
      <h1 className="type-display mt-4 text-4xl">Editar o site</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Textos, botões, preços e imagens de cada página. Publicar grava no branch main e o
        GitHub reconstrói o site. A senha não é gravada.
      </p>

      <aside className="mt-8 border border-border p-5">
        <h2 className="text-xl font-medium tracking-[-0.02em]">Token do GitHub</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Crie um token pessoal fino, só para o repositório {publishConfig.owner}/{publishConfig.repo}.
          Em Repository access, escolha esse repositório. Em Permissions: Contents, Read and write.
          Actions, Read, para o painel mostrar o status da reconstrução. O token fica só neste navegador.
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
        <input
          id="token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          className={fieldClass}
        />
        <details className="mt-4">
          <summary className="cursor-pointer font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
            Destino
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {(["owner", "repo", "branch"] as const).map((key) => (
              <label key={key} className="kicker text-steel">
                {key === "owner" ? "Dono" : key === "repo" ? "Repositório" : "Branch"}
                <input
                  value={draft.publish[key]}
                  onChange={(event) =>
                    setDraft({ ...draft, publish: { ...draft.publish, [key]: event.target.value } })
                  }
                  className={fieldClass}
                />
              </label>
            ))}
          </div>
        </details>
      </aside>

      <div className="mt-8 flex flex-wrap gap-2">
        {editorPages.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPage(item.id)}
            className={`min-h-11 border px-3 font-mono text-[11px] tracking-[0.12em] uppercase ${
              page === item.id ? "border-signal bg-signal text-background" : "border-border text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {page === "inicio" ? (
        <>
          <CopyGroup title="Início" fields={homeFields} values={copy.home} onChange={(key, value) => patchCopy("home", key, value)} />
          <SlotEditor
            label="Imagem de abertura"
            slot={draft.visuals.homeHero}
            file={files.homeHero}
            onChange={(homeHero) => setDraft({ ...draft, visuals: { ...draft.visuals, homeHero } })}
            onFile={(file) => setFileAt(setFiles, "homeHero", file)}
          />
          <ListTitle title="Três frentes" />
          {draft.practices.map((item, index) => (
            <div key={item.id} className="mt-4 border border-border p-4">
              <Field label="Título" value={item.title} onChange={(title) => updatePractice(setDraft, index, { title })} />
              <Field label="Texto" value={item.text} multiline onChange={(text) => updatePractice(setDraft, index, { text })} />
              <SlotEditor
                label="Imagem"
                slot={{ kind: "image", src: item.image, alt: "" }}
                file={files[`practice-${index}`]}
                onChange={(slot) => updatePractice(setDraft, index, { image: slot.src })}
                onFile={(file) => setFileAt(setFiles, `practice-${index}`, file)}
              />
            </div>
          ))}
          <ListTitle title="Setores" />
          {draft.sectors.map((item, index) => (
            <div key={item.id} className="mt-4 border border-border p-4">
              <Field label="Título" value={item.title} onChange={(title) => updateSector(setDraft, index, { title })} />
              <Field label="Texto" value={item.text} multiline onChange={(text) => updateSector(setDraft, index, { text })} />
              <Lines label="Pontos" items={item.points} onChange={(points) => updateSector(setDraft, index, { points })} />
              <SlotEditor
                label="Imagem"
                slot={{ kind: "image", src: item.image, alt: item.imageAlt }}
                file={files[`sector-${index}`]}
                onChange={(slot) => updateSector(setDraft, index, { image: slot.src, imageAlt: slot.alt })}
                onFile={(file) => setFileAt(setFiles, `sector-${index}`, file)}
              />
            </div>
          ))}
          <Gallery draft={draft} setDraft={setDraft} files={files} setFiles={setFiles} />
          <p className="mt-6 text-sm text-muted-foreground">
            O caso, o livro e o e-mail que aparecem no início editam-se em Casos, Livro e Contato.
          </p>
        </>
      ) : null}

      {page === "atuacao" ? (
        <>
          <CopyGroup
            title="Atuação"
            fields={[
              ["index", "Índice"],
              ["title", "Título"],
              ["lede", "Texto"],
              ["price", "Rótulo da faixa"],
              ["term", "Rótulo do prazo"],
              ["includes", "Rótulo do que entra"],
              ["forWho", "Rótulo de para quem"],
              ["earlier", "Título das frentes anteriores"],
              ["earlierLede", "Texto das frentes anteriores"],
            ]}
            values={copy.atuacao}
            onChange={(key, value) => patchCopy("atuacao", key, value)}
          />
          {draft.offers.map((offer, index) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              first={index === 0}
              onChange={(patch) =>
                setDraft({
                  ...draft,
                  offers: draft.offers.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
                })
              }
            />
          ))}
        </>
      ) : null}

      {page === "casos" ? (
        <>
          <CopyGroup
            title="Casos"
            fields={[
              ["index", "Índice"],
              ["title", "Título da página"],
              ["lede", "Texto"],
            ]}
            values={copy.casos}
            onChange={(key, value) => patchCopy("casos", key, value)}
          />
          <SlotEditor
            label="Imagem"
            slot={draft.visuals.casosImage}
            file={files.casosImage}
            onChange={(casosImage) => setDraft({ ...draft, visuals: { ...draft.visuals, casosImage } })}
            onFile={(file) => setFileAt(setFiles, "casosImage", file)}
          />
          {draft.cases[0] ? (
            <CaseCard
              item={draft.cases[0]}
              onChange={(patch) =>
                setDraft({
                  ...draft,
                  cases: draft.cases.map((item, index) => (index === 0 ? { ...item, ...patch } : item)),
                })
              }
            />
          ) : null}
        </>
      ) : null}

      {page === "estudos" ? (
        <FeedPage
          title="Estudos"
          fields={[
            ["index", "Índice"],
            ["title", "Título"],
            ["lede", "Texto"],
          ]}
          values={copy.estudos}
          onCopy={(key, value) => patchCopy("estudos", key, value)}
          items={draft.estudos}
          onItems={(estudos) => setDraft({ ...draft, estudos })}
          kind="estudo"
        />
      ) : null}

      {page === "briefing" ? (
        <FeedPage
          title="Short briefing"
          fields={[
            ["index", "Índice"],
            ["title", "Título"],
            ["lede", "Texto"],
          ]}
          values={copy.briefing}
          onCopy={(key, value) => patchCopy("briefing", key, value)}
          items={draft.briefings}
          onItems={(briefings) => setDraft({ ...draft, briefings })}
          kind="briefing"
        />
      ) : null}

      {page === "livro" ? (
        <>
          <CopyGroup
            title="Livro"
            fields={[
              ["index", "Índice"],
              ["lede", "Linha de abertura"],
              ["noLink", "Aviso sem loja"],
              ["criterion", "Rótulo do critério"],
              ["criterionBody", "Texto do critério"],
            ]}
            values={copy.livro}
            onChange={(key, value) => patchCopy("livro", key, value)}
          />
          <section className="mt-8 border border-border p-5">
            <Field label="Título" value={draft.book.title} onChange={(title) => setDraft({ ...draft, book: { ...draft.book, title } })} />
            <Field label="Autor" value={draft.book.author} onChange={(author) => setDraft({ ...draft, book: { ...draft.book, author } })} />
            <Field label="Estado" value={draft.book.status} onChange={(status) => setDraft({ ...draft, book: { ...draft.book, status } })} />
            <Field label="Texto" value={draft.book.summary} multiline onChange={(summary) => setDraft({ ...draft, book: { ...draft.book, summary } })} />
            <Lines label="Itens pendentes" items={draft.book.pending} onChange={(pending) => setDraft({ ...draft, book: { ...draft.book, pending } })} />
          </section>
        </>
      ) : null}

      {page === "sobre" ? (
        <>
          <CopyGroup
            title="Sobre"
            fields={[
              ["index", "Índice"],
              ["title", "Título"],
              ["lede", "Texto"],
              ["firmTitle", "Título da firma"],
              ["firmBody", "Texto da firma"],
              ["personTitle", "Título de quem assina"],
              ["personBody", "Texto de quem assina"],
              ["portrait", "Legenda da foto"],
              ["dates", "Datas"],
              ["linkedin", "Rótulo do LinkedIn"],
              ["languages", "Rótulo dos idiomas"],
              ["quotes", "Título das recomendações"],
              ["base", "Rótulo da base"],
              ["history", "Rótulo do histórico"],
            ]}
            values={copy.sobre}
            onChange={(key, value) => patchCopy("sobre", key, value)}
          />
          <SlotEditor
            label="Retrato"
            slot={draft.visuals.portrait}
            file={files.portrait}
            onChange={(portrait) => setDraft({ ...draft, visuals: { ...draft.visuals, portrait } })}
            onFile={(file) => setFileAt(setFiles, "portrait", file)}
          />
          <section className="mt-8 border border-border p-5">
            <h2 className="text-xl font-medium tracking-[-0.02em]">Identidade</h2>
            <Field label="Nome curto" value={draft.identity.name} onChange={(name) => setDraft({ ...draft, identity: { ...draft.identity, name } })} />
            <Field label="Nome da firma" value={draft.identity.legalName} onChange={(legalName) => setDraft({ ...draft, identity: { ...draft.identity, legalName } })} />
            <Field label="Pessoa" value={draft.identity.person} onChange={(person) => setDraft({ ...draft, identity: { ...draft.identity, person } })} />
            <Field label="Nome completo" value={draft.identity.personFull} onChange={(personFull) => setDraft({ ...draft, identity: { ...draft.identity, personFull } })} />
            <Field label="Base" value={draft.identity.base} onChange={(base) => setDraft({ ...draft, identity: { ...draft.identity, base } })} />
          </section>
          <ListTitle title="Credencial" />
          {draft.credentials.map((item, index) => (
            <div key={item.id} className="mt-4 border border-border p-4">
              <Field label="Número ou nome" value={item.value} onChange={(value) => updateCredential(setDraft, index, { value })} />
              <Field label="Rótulo" value={item.label} onChange={(label) => updateCredential(setDraft, index, { label })} />
              <Field label="Texto" value={item.detail} multiline onChange={(detail) => updateCredential(setDraft, index, { detail })} />
            </div>
          ))}
          <section className="mt-8 border border-border p-5">
            <h2 className="text-xl font-medium tracking-[-0.02em]">Notas</h2>
            {(
              [
                ["vertical", "Vertical"],
                ["units", "Unidades"],
                ["formation", "Formação"],
                ["languages", "Idiomas"],
                ["profile", "Perfil"],
                ["automation", "Automação"],
              ] as const
            ).map(([key, label]) => (
              <Field
                key={key}
                label={label}
                value={draft.credentialNotes[key]}
                multiline
                onChange={(value) =>
                  setDraft({ ...draft, credentialNotes: { ...draft.credentialNotes, [key]: value } })
                }
              />
            ))}
          </section>
          <ListTitle title="Recomendações" />
          {draft.recommendations.map((item, index) => (
            <div key={item.url} className="mt-4 border border-border p-4">
              <Field label="Nome" value={item.name} onChange={(name) => updateRecommendation(setDraft, index, { name })} />
              <Field label="Link" value={item.url} onChange={(url) => updateRecommendation(setDraft, index, { url })} />
              <Field label="Texto" value={item.quote} multiline onChange={(quote) => updateRecommendation(setDraft, index, { quote })} />
            </div>
          ))}
        </>
      ) : null}

      {page === "contato" ? (
        <>
          <CopyGroup
            title="Contato"
            fields={[
              ["index", "Índice"],
              ["title", "Título"],
              ["lede", "Texto"],
              ["direct", "Rótulo do contato direto"],
              ["formTitle", "Título do formulário"],
              ["formLede", "Texto do formulário"],
              ["name", "Rótulo do nome"],
              ["organization", "Rótulo da organização"],
              ["message", "Rótulo da mensagem"],
              ["submit", "Botão"],
              ["namePlaceholder", "Exemplo do nome"],
              ["organizationPlaceholder", "Exemplo da organização"],
              ["messagePlaceholder", "Exemplo da mensagem"],
              ["pendingChannels", "Telefone e WhatsApp"],
              ["noscript", "Texto sem JavaScript"],
            ]}
            values={copy.contato}
            onChange={(key, value) => patchCopy("contato", key, value)}
          />
          <SlotEditor
            label="Imagem"
            slot={draft.visuals.contatoHero}
            file={files.contatoHero}
            onChange={(contatoHero) => setDraft({ ...draft, visuals: { ...draft.visuals, contatoHero } })}
            onFile={(file) => setFileAt(setFiles, "contatoHero", file)}
          />
          <section className="mt-8 border border-border p-5">
            <Field label="E-mail" value={draft.identity.email} onChange={(email) => setDraft({ ...draft, identity: { ...draft.identity, email } })} />
            <Field label="Base" value={draft.identity.base} onChange={(base) => setDraft({ ...draft, identity: { ...draft.identity, base } })} />
            <Field label="LinkedIn" value={draft.identity.linkedin} onChange={(linkedin) => setDraft({ ...draft, identity: { ...draft.identity, linkedin } })} />
            <Field label="Texto do LinkedIn" value={draft.identity.linkedinLabel} onChange={(linkedinLabel) => setDraft({ ...draft, identity: { ...draft.identity, linkedinLabel } })} />
          </section>
        </>
      ) : null}

      {page === "rodape" ? (
        <>
          <CopyGroup
            title="Menu"
            fields={[
              ["inicio", "Início"],
              ["atuacao", "Atuação"],
              ["casos", "Casos"],
              ["estudos", "Estudos"],
              ["briefing", "Briefing"],
              ["livro", "Livro"],
              ["sobre", "Sobre"],
              ["contato", "Contato"],
            ]}
            values={copy.nav}
            onChange={(key, value) => patchCopy("nav", key, value)}
          />
          <CopyGroup
            title="Rodapé"
            fields={[
              ["rights", "Direitos"],
              ["note", "Frase"],
            ]}
            values={copy.footer}
            onChange={(key, value) => patchCopy("footer", key, value)}
          />
          <section className="mt-8 border border-border p-5">
            <Field label="E-mail" value={draft.identity.email} onChange={(email) => setDraft({ ...draft, identity: { ...draft.identity, email } })} />
            <Field label="Base" value={draft.identity.base} onChange={(base) => setDraft({ ...draft, identity: { ...draft.identity, base } })} />
          </section>
        </>
      ) : null}

      <section className="mt-10 border border-border p-5">
        <h2 className="text-xl font-medium tracking-[-0.02em]">O que muda</h2>
        {changes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nenhuma alteração ainda.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {changes.map((change) => (
              <li key={`${change.label}-${change.before}-${change.after}`} className="py-3 text-sm">
                <p className="kicker text-steel">{change.label}</p>
                <p className="mt-2 text-muted-foreground line-through">{change.before}</p>
                <p className="mt-1">{change.after}</p>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={onSave}
          className="mt-6 inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase disabled:opacity-50"
        >
          {busy ? "Salvando" : "Publicar"}
        </button>
        {status ? <p className="mt-4 text-sm text-muted-foreground">{status}</p> : null}
        {commitUrl ? (
          <a href={commitUrl} className="mt-3 block text-sm text-signal underline decoration-signal/40 underline-offset-4" target="_blank" rel="noopener noreferrer">
            Ver o commit
          </a>
        ) : null}
        {runUrl ? (
          <a href={runUrl} className="mt-2 block text-sm text-signal underline decoration-signal/40 underline-offset-4" target="_blank" rel="noopener noreferrer">
            Ver a reconstrução no Actions
          </a>
        ) : null}
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          A senha não fica no repositório. Para trocá-la, gere outro SHA-256, atualize
          ADMIN_PASSWORD_HASH no workflow, no secret de Actions ou na Vercel e publique de novo.
        </p>
      </section>
    </section>
  );
}

function ListTitle({ title }: { title: string }) {
  return <h2 className="mt-10 text-xl font-medium tracking-[-0.02em]">{title}</h2>;
}

function setFileAt(
  setFiles: React.Dispatch<React.SetStateAction<Record<string, File>>>,
  key: string,
  file: File | null
) {
  setFiles((current) => {
    const next = { ...current };
    if (file) next[key] = file;
    else delete next[key];
    return next;
  });
}

function updatePractice(
  setDraft: React.Dispatch<React.SetStateAction<SiteDraft>>,
  index: number,
  patch: Partial<SiteDraft["practices"][number]>
) {
  setDraft((current) => ({
    ...current,
    practices: current.practices.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
  }));
}

function updateSector(
  setDraft: React.Dispatch<React.SetStateAction<SiteDraft>>,
  index: number,
  patch: Partial<SiteDraft["sectors"][number]>
) {
  setDraft((current) => ({
    ...current,
    sectors: current.sectors.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
  }));
}

function updateCredential(
  setDraft: React.Dispatch<React.SetStateAction<SiteDraft>>,
  index: number,
  patch: Partial<SiteDraft["credentials"][number]>
) {
  setDraft((current) => ({
    ...current,
    credentials: current.credentials.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
  }));
}

function updateRecommendation(
  setDraft: React.Dispatch<React.SetStateAction<SiteDraft>>,
  index: number,
  patch: Partial<SiteDraft["recommendations"][number]>
) {
  setDraft((current) => ({
    ...current,
    recommendations: current.recommendations.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item
    ),
  }));
}

function applyFileTarget(draft: SiteDraft, key: string, src: string, kind: "image" | "video") {
  if (key === "homeHero" || key === "contatoHero" || key === "casosImage" || key === "portrait") {
    draft.visuals[key] = { ...draft.visuals[key], src, kind };
    return;
  }
  if (key.startsWith("practice-")) {
    const index = Number(key.slice("practice-".length));
    if (draft.practices[index]) draft.practices[index].image = src;
    return;
  }
  if (key.startsWith("sector-")) {
    const index = Number(key.slice("sector-".length));
    if (draft.sectors[index]) draft.sectors[index].image = src;
    return;
  }
  if (key.startsWith("media-")) {
    const id = key.slice("media-".length);
    const item = draft.media.find((entry) => entry.id === id);
    if (item) {
      item.src = src;
      item.kind = kind;
    }
  }
}

function OfferCard({
  offer,
  first,
  onChange,
}: {
  offer: Offer;
  first: boolean;
  onChange: (patch: Partial<Offer>) => void;
}) {
  return (
    <section className="mt-6 border border-border p-5">
      <h2 className="text-xl font-medium tracking-[-0.02em]">{first ? "Oferta principal" : offer.title || "Oferta"}</h2>
      <Field label="Linha de cima" value={offer.eyebrow} onChange={(eyebrow) => onChange({ eyebrow })} />
      <Field label="Nome" value={offer.title} onChange={(title) => onChange({ title })} />
      <Field label="Descrição" value={offer.summary} multiline onChange={(summary) => onChange({ summary })} />
      <Field label="Para quem" value={offer.forWho} multiline onChange={(forWho) => onChange({ forWho })} />
      <Field
        label="Faixa — vazio fica [PENDENTE]"
        value={offer.price ?? ""}
        onChange={(price) => onChange({ price: price.trim() ? price : null })}
      />
      <Field
        label="Prazo — vazio fica [PENDENTE]"
        value={offer.term ?? ""}
        onChange={(term) => onChange({ term: term.trim() ? term : null })}
      />
      <Field label="Nota" value={offer.note ?? ""} onChange={(note) => onChange({ note })} />
      <Lines
        label="O que entra"
        items={[...offer.includes]}
        onChange={(includes) => onChange({ includes })}
      />
    </section>
  );
}

function CaseCard({
  item,
  onChange,
}: {
  item: SiteDraft["cases"][number];
  onChange: (patch: Partial<SiteDraft["cases"][number]>) => void;
}) {
  function updateField(index: number, patch: Partial<CaseField>) {
    onChange({
      fields: item.fields.map((field, fieldIndex) => (fieldIndex === index ? { ...field, ...patch } : field)),
    });
  }
  return (
    <section className="mt-8 border border-border p-5">
      <h2 className="text-xl font-medium tracking-[-0.02em]">Caso</h2>
      <Field label="Título" value={item.title} onChange={(title) => onChange({ title })} />
      <Field label="Classificação" value={item.classification} onChange={(classification) => onChange({ classification })} />
      {item.fields.map((field, index) => (
        <div key={`${field.label}-${index}`} className="mt-4 border border-border p-4">
          <Field label="Rótulo" value={field.label} onChange={(label) => updateField(index, { label })} />
          <Field label="Texto" value={field.value} multiline onChange={(value) => updateField(index, { value })} />
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(field.pending)}
              onChange={(event) => updateField(index, { pending: event.target.checked })}
            />
            Mostrar como [PENDENTE]
          </label>
          <button
            type="button"
            onClick={() => onChange({ fields: item.fields.filter((_, fieldIndex) => fieldIndex !== index) })}
            className="mt-3 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
          >
            Remover campo
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange({ fields: [...item.fields, emptyCaseField()] })}
        className="mt-4 font-mono text-[11px] tracking-[0.12em] text-signal uppercase"
      >
        Adicionar campo
      </button>
    </section>
  );
}

function FeedPage({
  title,
  fields,
  values,
  onCopy,
  items,
  onItems,
  kind,
}: {
  title: string;
  fields: readonly (readonly [string, string])[];
  values: Record<string, string>;
  onCopy: (key: string, value: string) => void;
  items: FeedDraft[];
  onItems: (items: FeedDraft[]) => void;
  kind: "estudo" | "briefing";
}) {
  return (
    <>
      <CopyGroup title={title} fields={fields} values={values} onChange={onCopy} />
      <button
        type="button"
        onClick={() => onItems([emptyFeed(kind), ...items])}
        className="mt-6 font-mono text-[11px] tracking-[0.12em] text-signal uppercase"
      >
        Adicionar
      </button>
      {items.map((item, index) => (
        <details key={item.id} className="mt-4 border border-border p-4">
          <summary className="cursor-pointer text-base">{item.title || "Sem título"}</summary>
          <Field label="Título" value={item.title} onChange={(value) => onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, title: value } : entry))} />
          <Field label="Data (AAAA-MM-DD)" value={item.date} onChange={(date) => onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, date } : entry))} />
          <Field label="Resumo" value={item.excerpt} multiline onChange={(excerpt) => onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, excerpt } : entry))} />
          <Field label="Link" value={item.url} onChange={(url) => onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, url } : entry))} />
          <label className="mt-5 block">
            <span className="kicker text-steel">Origem</span>
            <select
              value={item.source}
              onChange={(event) =>
                onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, source: event.target.value === "substack" ? "substack" : "linkedin" } : entry))
              }
              className={fieldClass}
            >
              <option value="linkedin">LinkedIn</option>
              <option value="substack">Substack</option>
            </select>
          </label>
          <Field
            label="Texto — uma linha em branco separa parágrafos; # inicia um intertítulo"
            value={item.bodyText}
            multiline
            onChange={(bodyText) =>
              onItems(items.map((entry, entryIndex) => entryIndex === index ? { ...entry, bodyText, bodyEdited: true, body: textToBody(bodyText) } : entry))
            }
          />
          <button
            type="button"
            onClick={() => onItems(items.filter((_, entryIndex) => entryIndex !== index))}
            className="mt-4 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
          >
            Remover
          </button>
        </details>
      ))}
    </>
  );
}

function Gallery({
  draft,
  setDraft,
  files,
  setFiles,
}: {
  draft: SiteDraft;
  setDraft: React.Dispatch<React.SetStateAction<SiteDraft>>;
  files: Record<string, File>;
  setFiles: React.Dispatch<React.SetStateAction<Record<string, File>>>;
}) {
  function update(id: string, patch: Partial<MediaItem>) {
    setDraft((current) => ({
      ...current,
      media: current.media.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }
  return (
    <section className="mt-10">
      <h2 className="text-xl font-medium tracking-[-0.02em]">Galeria do início</h2>
      <button
        type="button"
        onClick={() =>
          setDraft({
            ...draft,
            media: [
              { id: `midia-${Date.now()}`, kind: "image", title: "", caption: "", src: "", showOnHome: true },
              ...draft.media,
            ],
          })
        }
        className="mt-4 font-mono text-[11px] tracking-[0.12em] text-signal uppercase"
      >
        Adicionar mídia
      </button>
      {draft.media.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhuma mídia publicada.</p>
      ) : null}
      {draft.media.map((item) => (
        <div key={item.id} className="mt-4 border border-border p-4">
          <Field label="Título" value={item.title} onChange={(title) => update(item.id, { title })} />
          <Field label="Legenda" value={item.caption} multiline onChange={(caption) => update(item.id, { caption })} />
          <Field label="Endereço ou link de vídeo" value={item.src} onChange={(src) => update(item.id, { src, kind: /youtu\.?be|vimeo|\.mp4|\.webm/i.test(src) ? "video" : "image" })} />
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={item.showOnHome} onChange={(event) => update(item.id, { showOnHome: event.target.checked })} />
            Mostrar no início
          </label>
          <label className="kicker mt-4 block text-steel">
            Arquivo
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              className="mt-2 block w-full text-sm"
              onChange={(event) => setFileAt(setFiles, `media-${item.id}`, event.target.files?.[0] ?? null)}
            />
          </label>
          {files[`media-${item.id}`] ? (
            <p className="mt-2 text-sm text-muted-foreground">{files[`media-${item.id}`].name}</p>
          ) : null}
          <button
            type="button"
            onClick={() => setDraft({ ...draft, media: draft.media.filter((entry) => entry.id !== item.id) })}
            className="mt-4 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
          >
            Remover
          </button>
        </div>
      ))}
    </section>
  );
}
