"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, LoaderCircle, RefreshCw, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

type ReviewRequest = {
  _id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  patient: { name: string; email: string } | null;
  doctor: { name: string; specialty: string } | null;
  appointment: { date?: string; startTime?: string; endTime?: string } | null;
};
type ReviewRequestsResponse = {
  reviews: ReviewRequest[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
type ReviewDecision = "Approved" | "Rejected";

export function AdminReviewRequests() {
  const [data, setData] = useState<ReviewRequestsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    setLoading(true);
    const result = await requestAuth<ReviewRequestsResponse>(`reviews/admin/requests?page=${requestedPage}&limit=25`, { method: "GET" });
    if (result.success) {
      setData(result.data);
      setError(null);
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(page); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, page]);

  async function decide(review: ReviewRequest, status: ReviewDecision) {
    setBusyId(review._id);
    setError(null);
    const result = await requestAuth<unknown>(`reviews/admin/${review._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    if (result.success) {
      const total = Math.max(0, (data?.pagination.total ?? 1) - 1);
      const totalPages = Math.ceil(total / (data?.pagination.limit ?? 25));
      const nextPage = Math.min(page, Math.max(1, totalPages));
      if (nextPage !== page) setPage(nextPage);
      else await load(page);
      showToast(status === "Approved" ? "Review approved and published." : "Review rejected.");
    } else {
      setError(result.message);
      showToast(result.message, "error");
    }
    setBusyId(null);
  }

  return <Card>
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><CardTitle>Pending reviews</CardTitle><CardDescription className="mt-1">Approve patient reviews before they appear on CareSync.</CardDescription></div>
        <Button disabled={loading} onClick={() => void load(page)} size="sm" type="button" variant="outline"><RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />Refresh requests</Button>
      </div>
    </CardHeader>
    <CardContent>
      {data && !loading && <p className="mb-3 text-xs text-muted-foreground">{data.pagination.total.toLocaleString()} pending review{data.pagination.total === 1 ? "" : "s"}</p>}
      {error && <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{error}</p>}
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading review requests…</p> : data?.reviews.length ? <div className="space-y-3">{data.reviews.map((review) => <article className="rounded-xl border p-4" key={review._id}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><p className="font-semibold">{review.patient?.name || "Patient"}</p><p className="mt-1 text-sm text-muted-foreground">{review.patient?.email || "Email unavailable"}</p></div>
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/5 px-2.5 py-1 text-sm font-medium text-amber-600"><Star aria-hidden="true" className="size-4 fill-current" />{review.rating}/5</div>
        </div>
        <p className="mt-3 text-sm">{review.doctor?.name || "CareSync specialist"}{review.doctor?.specialty ? ` · ${review.doctor.specialty}` : ""}</p>
        {review.appointment?.date && <p className="mt-1 text-xs text-muted-foreground">Visit {review.appointment.date}{review.appointment.startTime ? ` · ${review.appointment.startTime}–${review.appointment.endTime || ""}` : ""}</p>}
        <p className="mt-3 whitespace-pre-wrap break-words border-t pt-3 text-sm leading-6 text-muted-foreground">{review.comment || "No written comment was provided."}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><time className="text-xs text-muted-foreground" dateTime={review.createdAt}>Submitted {new Date(review.createdAt).toLocaleString()}</time><div className="flex gap-2"><Button disabled={busyId !== null} onClick={() => void decide(review, "Rejected")} size="sm" type="button" variant="outline">{busyId === review._id ? <LoaderCircle className="size-4 animate-spin" /> : <XCircle className="size-4" />}Reject</Button><Button disabled={busyId !== null} onClick={() => void decide(review, "Approved")} size="sm" type="button">{busyId === review._id ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}Approve</Button></div></div>
      </article>)}</div> : !error && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">There are no pending review requests.</p>}
      {data && data.pagination.totalPages > 1 && <nav aria-label="Review request pages" className="mt-4 flex items-center justify-center gap-3"><Button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} size="sm" type="button" variant="outline">Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages}</span><Button disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} size="sm" type="button" variant="outline">Next</Button></nav>}
    </CardContent>
  </Card>;
}
