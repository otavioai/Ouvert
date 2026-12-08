"use client";

import { useEffect, useState } from "react";

import { Editor } from "@/app/admin/editor";
import {
  clearAdminSession,
  isAdminLoggedIn,
  isAdminPasswordConfigured,
  setAdminSession,
  verifyAdminPassword,
} from "@/lib/admin-auth";

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground";

export function AdminApp({ passwordHash }: { passwordHash: string }) {
  const configured = isAdminPasswordConfigured(passwordHash);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    if (!configured) {
      clearAdminSession();
      queueMicrotask(() => {
        setAuthed(false);
        setReady(true);
      });
      return;
    }
    const loggedIn = isAdminLoggedIn();
    queueMicrotask(() => {
      setAuthed(loggedIn);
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
          Esta área edita textos, imagens e vídeos do site. A senha abre o painel. O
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
          {loginError ? <p className="mt-3 text-sm text-signal">{loginError}</p> : null}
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
    <>
      <div className="mx-auto flex w-full max-w-3xl justify-end px-5 pt-8">
        <button
          type="button"
          onClick={logout}
          className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
        >
          Sair
        </button>
      </div>
      <Editor />
    </>
  );
}
