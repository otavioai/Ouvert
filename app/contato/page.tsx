import { ContactView } from "@/components/site-views";
import { liveMetadata } from "@/lib/page-routes";

export const metadata = liveMetadata("contact");

export default function Page() {
  return <ContactView locale="pt" />;
}
