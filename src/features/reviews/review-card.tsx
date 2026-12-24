import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PublicReview } from "@/types/reviews";

export function ReviewCard({ review }: { review: PublicReview }) {
  return (
    <Card className="h-full border-primary/15">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="break-words text-base">{review.patient?.displayName ?? "CareSync patient"}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {review.doctor ? `Visit with ${review.doctor.displayName} · ${review.doctor.specialty}` : "Completed specialist visit"}
            </p>
          </div>
          <Badge variant="warning" className="shrink-0 gap-1">
            <Star aria-hidden="true" className="size-3.5 fill-current" />
            {review.rating}/5
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-6 text-foreground">{review.comment || "No written comment was provided."}</p>
      </CardContent>
    </Card>
  );
}
