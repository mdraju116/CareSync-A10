import { DoctorApprovalBadge } from "@/features/doctors/doctor-approval-badge";
import { OperatorAnalytics } from "@/features/analytics/operator-analytics";
import { OperatorPaymentHistory } from "@/features/appointments/operator-payment-history";

export default function OperatorDashboardPage() {
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-muted-foreground">Doctor workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Dashboard</h1></div>
      <DoctorApprovalBadge />
    </div>
    <OperatorAnalytics />
    <OperatorPaymentHistory />
  </div>;
}
