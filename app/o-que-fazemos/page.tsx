import { PracticeView } from "@/components/site-views";
import { liveMetadata } from "@/lib/page-routes";

export const metadata = liveMetadata("practice");

export default function Page() {
  return <PracticeView locale="pt" />;
}
