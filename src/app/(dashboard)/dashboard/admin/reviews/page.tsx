import { AdminReviewRequests } from "@/features/admin/admin-review-requests";

export default function AdminReviewRequestsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Administrator workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Review requests</h1></div>
    <AdminReviewRequests />
  </div>;
}
