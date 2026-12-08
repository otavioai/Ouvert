import { AboutView } from "@/components/site-views";
import { liveMetadata } from "@/lib/page-routes";

export const metadata = liveMetadata("about");

export default function Page() {
  return <AboutView locale="pt" />;
}
