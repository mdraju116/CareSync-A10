import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { AdminOverview } from "@/features/admin/admin-overview";

export default function AdminDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="Admin" /><AdminOverview /></div>;
}
