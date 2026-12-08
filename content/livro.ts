import type { Locale } from "@/content/i18n";
import { site } from "@/content/site";

export type Book = {
  title: string;
  author: string;
  status: string;
  summary: string;
  pending: readonly string[];
};

const pt: Book = {
  title: site.bookTitle,
  author: site.person,
  status: "Em breve",
  summary:
    "O livro de Otávio Berti está em preparação. O título guarda o critério da casa: a decisão passa; a hipótese que a sustentou continua disponível para ser testada. É isso que permite a uma estratégia sobreviver ao tempo.",
  pending: ["Editora [PENDENTE]", "Data [PENDENTE]", "Forma de compra [PENDENTE]"],
};

export const book: Record<Locale, Book> = { pt };
