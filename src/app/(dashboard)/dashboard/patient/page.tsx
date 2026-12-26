import { DashboardOverview } from "@/features/dashboards/dashboard-overview";
import { SavedDoctorsSection } from "@/features/doctors/saved-doctors-section";

export default function PatientDashboardPage() {
  return <div className="space-y-6"><DashboardOverview role="User" /><SavedDoctorsSection /></div>;
}
