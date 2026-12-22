import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { AdminOverview } from "@/features/admin/admin-overview";
import { AdminUserManagement } from "@/features/admin/admin-user-management";
import { AdminTransactions } from "@/features/admin/admin-transactions";

export default function AdminDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="Admin" /><AdminOverview /><AdminUserManagement /><AdminTransactions /></div>;
}
