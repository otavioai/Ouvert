import { RedirectNotice } from "@/components/redirect-notice";
import { hrefFor } from "@/lib/routes";

export const metadata = { robots: { index: false, follow: true }, alternates: { canonical: "/ideias/" } };

export default function Page() {
  return <RedirectNotice to={hrefFor("ideas", "pt")} />;
}
