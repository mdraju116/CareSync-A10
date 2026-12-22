import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { OperatorSchedule } from "@/features/slots/operator-schedule";
import { OperatorQueue } from "@/features/appointments/operator-queue";

export default function OperatorDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="Operator" /><OperatorSchedule /><OperatorQueue /></div>;
}
