import type { Metadata } from "next";

import { NotFoundView } from "@/components/not-found-view";
import { getDictionary } from "@/content/i18n";

const copy = getDictionary();

export const metadata: Metadata = {
  title: copy.meta.notFoundTitle,
  description: copy.meta.notFoundDescription,
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundView />;
}
