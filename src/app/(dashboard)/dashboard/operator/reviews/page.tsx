import { OperatorReviews } from "@/features/appointments/operator-reviews";

export default function OperatorReviewsPage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Doctor workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Reviews</h1></div>
    <OperatorReviews />
  </div>;
}
