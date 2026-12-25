"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type DoctorReview = {
  _id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  patient: { displayName: string } | null;
};

type DoctorReviewsResponse = {
  reviews: DoctorReview[];
  summary: { averageRating: number; reviewCount: number };
};

type OwnDoctorProfile = { doctorId: string };

export function OperatorReviews() {
  const [data, setData] = useState<DoctorReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const doctorResult = await requestAuth<OwnDoctorProfile>("doctors/me", { method: "GET" });
    if (!doctorResult.success) {
      setError(doctorResult.message);
      setLoading(false);
      return;
    }

    const result = await requestAuth<DoctorReviewsResponse>(`reviews/doctor/${encodeURIComponent(doctorResult.data.doctorId)}`, { method: "GET" });
    if (result.success) {
      setData(result.data);
      setError(null);
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return <div className="space-y-6">
    <Card>
      <CardHeader><CardTitle>Patient reviews</CardTitle><CardDescription>Approved reviews for your specialist profile.</CardDescription></CardHeader>
      <CardContent>
        {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {loading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading your reviews…</p>
        ) : data ? (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-background p-4">
            <div aria-label={`${data.summary.averageRating.toFixed(1)} out of 5 stars`} className="flex items-center gap-1 text-amber-500" role="img">
              {[1, 2, 3, 4, 5].map((star) => <Star aria-hidden="true" className={`size-5 ${star <= Math.round(data.summary.averageRating) ? "fill-current" : "fill-transparent"}`} key={star} />)}
            </div>
            <p className="font-semibold">{data.summary.averageRating.toFixed(1)} / 5</p>
            <p className="text-sm text-muted-foreground">{data.summary.reviewCount.toLocaleString()} patient review{data.summary.reviewCount === 1 ? "" : "s"}</p>
          </div>
        ) : null}
      </CardContent>
    </Card>

    {!loading && !error && data && (data.reviews.length ? (
      <div className="space-y-3">
        {data.reviews.map((review) => (
          <article className="rounded-xl border bg-card p-4 sm:p-5" key={review._id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{review.patient?.displayName || "CareSync patient"}</h2>
                <time className="mt-1 block text-xs text-muted-foreground" dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
              </div>
              <div aria-label={`${review.rating} out of 5 stars`} className="flex items-center gap-1 text-amber-500" role="img">
                {[1, 2, 3, 4, 5].map((star) => <Star aria-hidden="true" className={`size-4 ${star <= review.rating ? "fill-current" : "fill-transparent"}`} key={star} />)}
              </div>
            </div>
            {review.comment && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{review.comment}</p>}
          </article>
        ))}
      </div>
    ) : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No approved patient reviews yet.</p>)}

    {!loading && <Button type="button" variant="ghost" size="sm" onClick={() => void load()}><RefreshCw aria-hidden="true" className="size-4" />Refresh reviews</Button>}
  </div>;
}
