import { PatientAppointments } from "@/features/appointments/patient-appointments";

export default function PatientAppointmentsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Patient workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">My Appointments</h1></div>
    <PatientAppointments />
  </div>;
}
