import { AdminDepartments } from "@/features/admin/admin-departments";

export default function AdminDepartmentsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Add Department</h1></div>
    <AdminDepartments />
  </div>;
}
