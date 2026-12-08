import { IdeasView } from "@/components/site-views";
import { liveMetadata, published } from "@/lib/page-routes";

export const metadata = liveMetadata("ideas");

export default function Page() {
  return <IdeasView locale="pt" items={published("pt")} />;
}
