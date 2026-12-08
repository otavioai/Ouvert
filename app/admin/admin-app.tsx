"use client";

import { useEffect, useState } from "react";

import publishConfig from "@/content/publish.json";
import mediaFile from "@/content/media.json";
import {
  clearAdminSession,
  getGithubToken,
  isAdminLoggedIn,
  isAdminPasswordConfigured,
  setAdminSession,
  setGithubToken,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { putGithubFile, putGithubText } from "@/lib/github-publish";
import type { MediaItem } from "@/lib/media";

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground";

function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
}

function newMediaId() {
  return `midia-${Date.now()}`;
}

function newMediaPath(name: string) {
  return `public/media/${Date.now()}-${safeName(name) || "arquivo"}`;
}

export function AdminApp({ passwordHash }: { passwordHash: string }) {
  const configured = isAdminPasswordConfigured(passwordHash);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [items, setItems] = useState<MediaItem[]>(mediaFile.items as MediaItem[]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [showOnHome, setShowOnHome] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [owner, setOwner] = useState(publishConfig.owner);
  const [repo, setRepo] = useState(publishConfig.repo);
  const [branch, setBranch] = useState(publishConfig.branch);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!configured) {
      clearAdminSession();
      queueMicrotask(() => {
        setAuthed(false);
        setToken("");
        setReady(true);
      });
      return;
    }
    const loggedIn = isAdminLoggedIn();
    const savedToken = getGithubToken();
    queueMicrotask(() => {
      setAuthed(loggedIn);
      setToken(savedToken);
      setReady(true);
    });
  }, [configured]);

  async function onLogin(event: React.FormEvent) {
    event.preventDefault();
    if (!configured) {
      setLoginError("O painel está fechado neste build.");
      return;
    }
    const ok = await verifyAdminPassword(password, passwordHash);
    if (!ok) {
      setLoginError("Senha incorreta.");
      return;
    }
    setAdminSession();
    setAuthed(true);
    setLoginError("");
    setPassword("");
  }

  function logout() {
    clearAdminSession();
    setAuthed(false);
    setToken("");
  }

  async function publish(nextItems: MediaItem[], options?: { includeDraft?: boolean }) {
    const githubToken = token.trim();
    if (!githubToken) {
      throw new Error("Informe o token do GitHub para publicar.");
    }
    const target = { owner: owner.trim(), repo: repo.trim(), branch: branch.trim() };
    if (!target.owner || !target.repo || !target.branch) {
      throw new Error("Preencha dono, repositório e branch.");
    }
    setGithubToken(githubToken);
    if (options?.includeDraft && file) {
      if (file.size > 20 * 1024 * 1024) {
        throw new Error("Arquivo acima de 20 MB. Use um link de vídeo.");
      }
      const path = newMediaPath(file.name);
      await putGithubFile({
        target,
        token: githubToken,
        path,
        file,
        message: `Adiciona mídia ${file.name}`,
      });
      const src = `/${path.replace(/^public\//, "")}`;
      const kind = file.type.startsWith("video/") ? "video" : "image";
      nextItems = [
        {
          id: newMediaId(),
          kind,
          title: title.trim() || file.name,
          caption: caption.trim(),
          src,
          showOnHome,
        },
        ...nextItems,
      ];
    } else if (options?.includeDraft && videoUrl.trim()) {
      nextItems = [
        {
          id: newMediaId(),
          kind: "video",
          title: title.trim() || "Vídeo",
          caption: caption.trim(),
          src: videoUrl.trim(),
          showOnHome,
        },
        ...nextItems,
      ];
    }
    await putGithubText({
      target,
      token: githubToken,
      path: publishConfig.mediaPath,
      text: `${JSON.stringify({ items: nextItems }, null, 2)}\n`,
      message: "Atualiza a mídia do site",
    });
    await putGithubText({
      target,
      token: githubToken,
      path: "content/publish.json",
      text: `${JSON.stringify({ ...publishConfig, ...target }, null, 2)}\n`,
      message: "Atualiza o destino de publicação",
    });
    return nextItems;
  }

  async function onAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!file && !videoUrl.trim()) {
      setStatus("Escolha uma imagem, um vídeo ou cole um link.");
      return;
    }
    setBusy(true);
    setStatus("Publicando…");
    try {
      const next = await publish(items, { includeDraft: true });
      setItems(next);
      setTitle("");
      setCaption("");
      setVideoUrl("");
      setFile(null);
      setStatus("Publicado. O site no ar atualiza quando o GitHub terminar de reconstruir.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível publicar.");
    } finally {
      setBusy(false);
    }
  }

  async function onRemove(id: string) {
    setBusy(true);
    setStatus("Removendo…");
    try {
      const next = items.filter((item) => item.id !== id);
      const published = await publish(next);
      setItems(published);
      setStatus("Removido. O site no ar atualiza quando o GitHub terminar de reconstruir.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível remover.");
    } finally {
      setBusy(false);
    }
  }

  if (!configured) {
    return (
      <section className="mx-auto w-full max-w-md px-5 py-20">
        <p className="kicker text-signal">Atualização</p>
        <h1 className="type-display mt-4 text-4xl">Painel fechado</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Este build não tem <span className="font-mono">ADMIN_PASSWORD_HASH</span>.
          O login fica recusado até a variável existir no ambiente e o site ser
          publicado de novo.
        </p>
      </section>
    );
  }

  if (!ready) {
    return <p className="px-5 py-16 text-sm text-muted-foreground">Abrindo…</p>;
  }

  if (!authed) {
    return (
      <section className="mx-auto w-full max-w-md px-5 py-20">
        <p className="kicker text-signal">Atualização</p>
        <h1 className="type-display mt-4 text-4xl">Entrar</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Esta área publica imagens e vídeos no site. A senha abre o painel. O
          token do GitHub, pedido depois, é o que grava a mudança no ar.
        </p>
        <form onSubmit={onLogin} className="mt-8">
          <label htmlFor="senha" className="kicker text-steel">
            Senha
          </label>
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldClass}
          />
          {loginError ? (
            <p className="mt-3 text-sm text-signal">{loginError}</p>
          ) : null}
          <button
            type="submit"
            className="mt-6 inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase"
          >
            Entrar
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="kicker text-signal">Atualização</p>
          <h1 className="type-display mt-4 text-4xl">Mídia</h1>
        </div>
        <button
          type="button"
          onClick={logout}
          className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
        >
          Sair
        </button>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Imagem, vídeo ou link do YouTube e do Vimeo. O que estiver marcado
        aparece na Início. Publicar grava no GitHub e o site reconstruído
        passa a servir o arquivo.
      </p>

      <form onSubmit={onAdd} className="mt-10 border border-border p-5">
        <label htmlFor="titulo" className="kicker text-steel">
          Título
        </label>
        <input id="titulo" value={title} onChange={(event) => setTitle(event.target.value)} className={fieldClass} />
        <label htmlFor="legenda" className="kicker mt-6 block text-steel">
          Legenda
        </label>
        <textarea id="legenda" rows={3} value={caption} onChange={(event) => setCaption(event.target.value)} className={fieldClass} />
        <label htmlFor="arquivo" className="kicker mt-6 block text-steel">
          Arquivo
        </label>
        <input
          id="arquivo"
          type="file"
          accept="image/*,video/mp4,video/webm"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="mt-2 block w-full text-sm"
        />
        <label htmlFor="url" className="kicker mt-6 block text-steel">
          Ou link do vídeo
        </label>
        <input
          id="url"
          type="url"
          placeholder="https://"
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          className={fieldClass}
        />
        <label className="mt-6 flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={showOnHome}
            onChange={(event) => setShowOnHome(event.target.checked)}
          />
          Mostrar na Início
        </label>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <label className="kicker text-steel">
            Dono
            <input value={owner} onChange={(event) => setOwner(event.target.value)} className={fieldClass} />
          </label>
          <label className="kicker text-steel">
            Repositório
            <input value={repo} onChange={(event) => setRepo(event.target.value)} className={fieldClass} />
          </label>
          <label className="kicker text-steel">
            Branch
            <input value={branch} onChange={(event) => setBranch(event.target.value)} className={fieldClass} />
          </label>
        </div>
        <label htmlFor="token" className="kicker mt-6 block text-steel">
          Token do GitHub
        </label>
        <input
          id="token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          className={fieldClass}
        />
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase disabled:opacity-50"
        >
          Publicar
        </button>
      </form>

      {status ? <p className="mt-4 text-sm text-muted-foreground">{status}</p> : null}

      <ul className="mt-10 divide-y divide-border border-y border-border">
        {items.length === 0 ? (
          <li className="py-6 text-sm text-muted-foreground">Nenhuma mídia publicada.</li>
        ) : (
          items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-5">
              <div>
                <p className="kicker text-signal">{item.kind}</p>
                <p className="mt-2 text-base">{item.title}</p>
                <p className="mt-1 break-all text-sm text-muted-foreground">{item.src}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => onRemove(item.id)}
                className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase"
              >
                Remover
              </button>
            </li>
          ))
        )}
      </ul>

      <p className="mt-12 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        A senha não fica no repositório. Para trocá-la, gere outro SHA-256,
        atualize <span className="font-mono">ADMIN_PASSWORD_HASH</span> no
        workflow, no secret de Actions ou na Vercel e publique de novo.
      </p>
    </section>
  );
}
