"use client";

import { useState } from "react";

import queueFile from "@/content/linkedin-queue.json";
import { commitGithubChanges } from "@/lib/github-publish";

type QueueItem = {
  id: string;
  url: string;
  target: "estudos" | "briefing";
  status: "pending" | "imported" | "failed";
  error: string;
  addedAt: string;
};

function queueId() {
  return `li-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground";

export function LinkedInPanel({
  token,
  owner,
  repo,
  branch,
}: {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}) {
  const [items, setItems] = useState<QueueItem[]>(queueFile.items as QueueItem[]);
  const [urls, setUrls] = useState("");
  const [target, setTarget] = useState<"estudos" | "briefing">("briefing");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function enqueue() {
    const nextUrls = urls
      .split(/\s+/)
      .map((item) => item.trim())
      .filter((item) => /^https?:\/\/([a-z0-9-]+\.)?linkedin\.com\//i.test(item));
    if (!nextUrls.length) {
      setStatus("Cole uma ou mais URLs públicas do LinkedIn.");
      return;
    }
    if (!token.trim()) {
      setStatus("Informe o token do GitHub antes de enviar a fila.");
      return;
    }
    const known = new Set(items.map((item) => item.url));
    const additions: QueueItem[] = nextUrls
      .filter((url) => !known.has(url))
      .map((url) => ({
        id: queueId(),
        url,
        target,
        status: "pending",
        error: "",
        addedAt: new Date().toISOString(),
      }));
    if (!additions.length) {
      setStatus("Essas URLs já estão na fila.");
      return;
    }
    const next = [...additions, ...items];
    setBusy(true);
    setStatus("Salvando a fila…");
    try {
      await commitGithubChanges({
        target: { owner: owner.trim(), repo: repo.trim(), branch: branch.trim() },
        token: token.trim(),
        message: "Enfileira importação do LinkedIn",
        changes: [
          {
            path: "content/linkedin-queue.json",
            text: `${JSON.stringify({ items: next }, null, 2)}\n`,
          },
        ],
      });
      setItems(next);
      setUrls("");
      setStatus("Fila gravada. O GitHub vai buscar os dados públicos e reconstruir o site.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível gravar a fila.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 border border-border p-5">
      <h2 className="text-xl font-medium tracking-[-0.02em]">Importar do LinkedIn</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Cole a URL pública de um post ou artigo. O painel não fala com o LinkedIn: ele grava a fila no
        repositório, e uma Action busca título, resumo, imagem e data. O token atual (Contents e Actions
        Read) basta. Não é preciso permissão nova.
      </p>
      <label className="kicker mt-5 block text-steel">
        Destino
        <select
          value={target}
          onChange={(event) => setTarget(event.target.value === "estudos" ? "estudos" : "briefing")}
          className={fieldClass}
        >
          <option value="briefing">Short briefing</option>
          <option value="estudos">Estudos</option>
        </select>
      </label>
      <label className="kicker mt-5 block text-steel">
        URLs
        <textarea
          rows={4}
          value={urls}
          onChange={(event) => setUrls(event.target.value)}
          placeholder="https://www.linkedin.com/posts/…"
          className={fieldClass}
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={enqueue}
        className="mt-4 inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase disabled:opacity-50"
      >
        Colocar na fila
      </button>
      {status ? <p className="mt-3 text-sm text-muted-foreground">{status}</p> : null}
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {items.length === 0 ? (
          <li className="py-3 text-sm text-muted-foreground">Nenhum item na fila.</li>
        ) : (
          items.map((item) => (
            <li key={item.id} className="py-3 text-sm">
              <p className="kicker text-steel">
                {item.target === "estudos" ? "Estudos" : "Briefing"} ·{" "}
                {item.status === "pending" ? "pendente" : item.status === "imported" ? "importado" : "falhou"}
              </p>
              <p className="mt-1 break-all">{item.url}</p>
              {item.error ? <p className="mt-1 text-muted-foreground">{item.error}</p> : null}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
