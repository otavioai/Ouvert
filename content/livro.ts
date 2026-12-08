import type { Locale } from "@/content/i18n";
import bookPt from "@/content/copy/book.json";
import en from "@/content/copy/locales/en.json";
import es from "@/content/copy/locales/es.json";
import fr from "@/content/copy/locales/fr.json";

export type Book = {
  title: string;
  author: string;
  status: string;
  summary: string;
  pending: readonly string[];
};

export const book: Record<Locale, Book> = {
  pt: bookPt as Book,
  en: en.book as Book,
  es: es.book as Book,
  fr: fr.book as Book,
};
