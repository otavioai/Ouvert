import { MethodView } from "@/components/site-views";
import { liveMetadata } from "@/lib/page-routes";

export const metadata = liveMetadata("method");

export default function Page() {
  return <MethodView locale="pt" />;
}
