import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { PatientAppointments } from "@/features/appointments/patient-appointments";

export default function PatientDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="User" /><PatientAppointments /></div>;
}
