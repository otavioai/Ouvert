import { DiagnosisView } from "@/components/diagnosis-view";
import { liveMetadata } from "@/lib/page-routes";

export const metadata = liveMetadata("diagnosis");

export default function Page() {
  return <DiagnosisView locale="pt" />;
}
