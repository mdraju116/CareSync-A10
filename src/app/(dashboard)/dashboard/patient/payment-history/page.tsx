import { PatientPaymentHistory } from "@/features/appointments/patient-payment-history";

export default function PatientPaymentHistoryPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Patient workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Payment history</h1></div>
    <PatientPaymentHistory />
  </div>;
}
