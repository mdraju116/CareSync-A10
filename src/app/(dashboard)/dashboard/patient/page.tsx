import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { PatientPaymentHistory } from "@/features/appointments/patient-payment-history";
import { SavedDoctorsSection } from "@/features/doctors/saved-doctors-section";

export default function PatientDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="User" /><PatientPaymentHistory /><SavedDoctorsSection /></div>;
}
