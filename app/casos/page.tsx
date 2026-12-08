import { RedirectNotice } from "@/components/redirect-notice";

export const metadata = { robots: { index: false, follow: true }, alternates: { canonical: "/" } };

export default function Page() {
  return <RedirectNotice to="/" />;
}
