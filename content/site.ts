import identity from "@/content/copy/identity.json";

export const site = {
  name: identity.name,
  legalName: identity.legalName,
  url: "https://www.ouvertestrategias.com.br",
  locale: "pt-BR",
  ogLocale: "pt_BR",
  person: identity.person,
  personFull: identity.personFull,
  email: identity.email,
  linkedin: identity.linkedin,
  linkedinLabel: identity.linkedinLabel,
  base: identity.base,
  bookTitle: identity.bookTitle,
  offerName: identity.offerName,
} as const;

export const pages = [
  { path: "/", index: "00" },
  { path: "/atuacao", index: "01" },
  { path: "/casos", index: "02" },
  { path: "/estudos", index: "03" },
  { path: "/briefing", index: "04" },
  { path: "/livro", index: "05" },
  { path: "/sobre", index: "06" },
  { path: "/contato", index: "07" },
] as const;
