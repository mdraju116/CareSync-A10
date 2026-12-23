import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { AdminOverview } from "@/features/admin/admin-overview";
import { AdminTransactions } from "@/features/admin/admin-transactions";

export default function AdminDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="Admin" /><AdminOverview /><AdminTransactions /></div>;
}
