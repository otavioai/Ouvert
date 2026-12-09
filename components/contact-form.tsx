"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

import formConfig from "@/content/copy/form.json";
import type { Dictionary } from "@/content/i18n";
import { site } from "@/content/site";
import { track } from "@/lib/track";

const fieldClass =
  "mt-2 w-full border border-border bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-foreground";

export function ContactForm({ copy }: { copy: Dictionary }) {
  return (
    <Suspense fallback={null}>
      <ContactFormFields copy={copy} />
    </Suspense>
  );
}

function ContactFormFields({ copy }: { copy: Dictionary }) {
  const endpoint = formConfig.endpoint.trim();
  const params = useSearchParams();
  const preset = params.get("interesse") === "diagnostico" ? "diagnostico" : "";
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const required = ["name", "email", "challenge"];
    if (required.some((key) => !String(data.get(key) || "").trim())) {
      setError(copy.contact.required);
      return;
    }
    track("conversation_start", { from: "form" });
    if (!endpoint) {
      setStatus("error");
      setError(copy.contact.missingEndpoint);
      return;
    }
    if (data.get("botcheck")) {
      setStatus("error");
      setError(copy.contact.sendError);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const payload = (await response.json().catch(() => null)) as { success?: boolean } | null;
      if (!response.ok || payload?.success === false) throw new Error(String(response.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setError(copy.contact.sendError);
    }
  }

  return (
    <form className="relative grid gap-5" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="access_key" value={formConfig.accessKey} />
      <input type="hidden" name="subject" value="Contato pelo site — OUVERT" />
      <Field label={copy.contact.name} name="name" required />
      <Field label={copy.contact.company} name="company" />
      <Field label={copy.contact.email} name="email" type="email" required />
      <Field label={copy.contact.role} name="role" />
      <label className="block">
        <span className="kicker text-steel">{copy.contact.interest}</span>
        <select name="interest" defaultValue={preset} className={fieldClass}>
          {copy.contact.interests.map((item) => (
            <option key={item.value || "none"} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="kicker text-steel">
          {copy.contact.challenge}
          <span className="text-signal"> *</span>
        </span>
        <textarea name="challenge" required rows={5} className={fieldClass} />
      </label>
      <Field label={copy.contact.horizon} name="horizon" />
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          botcheck
          <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{copy.contact.lgpd}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-11 items-center border border-signal bg-signal px-4 font-mono text-[11px] tracking-[0.14em] text-background uppercase hover:bg-foreground disabled:opacity-60"
        >
          {status === "sending" ? copy.contact.sending : copy.contact.submit}
          <span aria-hidden="true" className="ml-3">
            →
          </span>
        </button>
        {status === "sent" ? (
          <p className="text-sm text-foreground" role="status">
            {copy.contact.sent}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-foreground" role="alert">
            {error}
          </p>
        ) : null}
      </div>
      <p className="text-sm text-muted-foreground">
        {copy.contact.mailto}{" "}
        <a
          href={`mailto:${site.email}`}
          className="text-foreground underline decoration-foreground/30 underline-offset-4"
          onClick={() => track("conversation_start", { from: "mailto" })}
        >
          {site.email}
        </a>
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="kicker text-steel">
        {label}
        {required ? <span className="text-signal"> *</span> : null}
      </span>
      <input name={name} type={type} required={required} autoComplete={name === "email" ? "email" : name} className={fieldClass} />
    </label>
  );
}
