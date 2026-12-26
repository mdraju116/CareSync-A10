import { OperatorPaymentHistory } from "@/features/appointments/operator-payment-history";

export default function OperatorPaymentHistoryPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Doctor workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Transactions</h1></div>
    <OperatorPaymentHistory />
  </div>;
}
