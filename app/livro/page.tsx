import { RedirectNotice } from "@/components/redirect-notice";
import { hrefFor } from "@/lib/routes";

export const metadata = { robots: { index: false, follow: true }, alternates: { canonical: "/sobre/" } };

export default function Page() {
  return <RedirectNotice to={hrefFor("about", "pt")} />;
}
