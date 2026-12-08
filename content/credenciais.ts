import type { Locale } from "@/content/i18n";
import type { Credential } from "@/content/types";
import credentialsPt from "@/content/copy/credentials.json";
import notesPt from "@/content/copy/credential-notes.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

export const credentials: Record<Locale, readonly Credential[]> = {
  pt: credentialsPt as readonly Credential[],
  en: en.credentials as readonly Credential[],
  es: es.credentials as readonly Credential[],
  fr: fr.credentials as readonly Credential[],
};

export const credentialNotes: Record<
  Locale,
  {
    vertical: string;
    units: string;
    formation: string;
    languages: string;
    profile: string;
    automation: string;
  }
> = {
  pt: notesPt,
  en: en.credentialNotes,
  es: es.credentialNotes,
  fr: fr.credentialNotes,
};
