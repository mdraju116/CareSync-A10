import { AdminSupportRequests } from "@/features/admin/admin-support-requests";

export default function AdminSupportPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Support requests</h1></div>
    <AdminSupportRequests />
  </div>;
}
