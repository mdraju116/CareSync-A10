import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { OperatorSchedule } from "@/features/slots/operator-schedule";
import { OperatorQueue } from "@/features/appointments/operator-queue";
import { OperatorAnalytics } from "@/features/analytics/operator-analytics";

export default function OperatorDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="Operator" /><OperatorSchedule /><OperatorQueue /><OperatorAnalytics /></div>;
}
