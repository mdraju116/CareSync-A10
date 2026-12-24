import { OperatorQueue } from "@/features/appointments/operator-queue";
import { OperatorPatientAnalytics } from "@/features/appointments/operator-patient-analytics";

export default function OperatorPatientsPage() {
  return <div className="space-y-6"><OperatorPatientAnalytics /><OperatorQueue /></div>;
}
