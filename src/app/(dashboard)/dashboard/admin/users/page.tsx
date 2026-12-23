import { AdminUserManagement } from "@/features/admin/admin-user-management";

export default function AdminUsersPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">User Management</h1></div>
    <AdminUserManagement />
  </div>;
}
