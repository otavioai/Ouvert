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
  phone: identity.phone,
  whatsapp: identity.whatsapp,
  linkedin: identity.linkedin,
  linkedinLabel: identity.linkedinLabel,
  base: identity.base,
  bookTitle: identity.bookTitle,
  offerName: identity.offerName,
} as const;

export const pages = [
  { key: "home", index: "00" },
  { key: "practice", index: "01" },
  { key: "method", index: "02" },
  { key: "ideas", index: "03" },
  { key: "about", index: "04" },
  { key: "contact", index: "05" },
] as const;
