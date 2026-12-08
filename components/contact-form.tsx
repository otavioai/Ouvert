"use client";

import type { FormEvent } from "react";

import type { Dictionary } from "@/content/i18n";

export function ContactForm({
  copy,
  email,
}: {
  copy: Dictionary;
  email: string;
}) {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("nome") ?? "").trim();
    const organization = String(data.get("organizacao") ?? "").trim();
    const message = String(data.get("mensagem") ?? "").trim();
    const subject = `OUVERT — ${organization || name || copy.contato.message}`;
    const body = [message, "", name, organization].filter(Boolean).join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const fieldClass =
    "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-foreground";

  return (
    <form onSubmit={onSubmit} className="max-w-xl" noValidate={false}>
      <div>
        <label htmlFor="nome" className="kicker text-steel">
          {copy.contato.name}
        </label>
        <input
          id="nome"
          name="nome"
          type="text"
          required
          autoComplete="name"
          placeholder={copy.contato.namePlaceholder}
          className={fieldClass}
        />
      </div>
      <div className="mt-6">
        <label htmlFor="organizacao" className="kicker text-steel">
          {copy.contato.organization}
        </label>
        <input
          id="organizacao"
          name="organizacao"
          type="text"
          autoComplete="organization"
          placeholder={copy.contato.organizationPlaceholder}
          className={fieldClass}
        />
      </div>
      <div className="mt-6">
        <label htmlFor="mensagem" className="kicker text-steel">
          {copy.contato.message}
        </label>
        <textarea
          id="mensagem"
          name="mensagem"
          required
          rows={6}
          placeholder={copy.contato.messagePlaceholder}
          className={fieldClass}
        />
      </div>
      <button
        type="submit"
        className="mt-8 inline-flex min-h-11 cursor-pointer items-center gap-3 border border-signal bg-signal px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-background uppercase transition-colors duration-150 hover:bg-foreground hover:text-background"
      >
        {copy.contato.submit}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
