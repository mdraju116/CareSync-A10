import { AdminPaidAppointments } from "@/features/admin/admin-paid-appointments";

export default function AdminAppointmentsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Appointments</h1></div>
    <AdminPaidAppointments />
  </div>;
}
