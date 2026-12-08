import type { Locale } from "@/content/i18n";
import type { Credential } from "@/content/types";
import credentialsPt from "@/content/copy/credentials.json";
import notesPt from "@/content/copy/credential-notes.json";

export const credentials: Record<Locale, readonly Credential[]> = {
  pt: credentialsPt as readonly Credential[],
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
};
