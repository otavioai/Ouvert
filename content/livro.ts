import type { Locale } from "@/content/i18n";
import bookPt from "@/content/copy/book.json";

export type Book = {
  title: string;
  author: string;
  status: string;
  summary: string;
  pending: readonly string[];
};

export const book: Record<Locale, Book> = {
  pt: bookPt as Book,
};
