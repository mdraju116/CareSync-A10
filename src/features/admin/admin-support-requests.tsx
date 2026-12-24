"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, LoaderCircle, Mail, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

type SupportRequest = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "Open" | "In-Progress" | "Resolved";
  createdAt: string;
  updatedAt: string;
};
type SupportRequestsResponse = {
  requests: SupportRequest[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

function statusVariant(status: SupportRequest["status"]) {
  if (status === "Resolved") return "success";
  if (status === "In-Progress") return "secondary";
  return "warning";
}

export function AdminSupportRequests() {
  const [data, setData] = useState<SupportRequestsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    setLoading(true);
    const result = await requestAuth<SupportRequestsResponse>(`contact/admin?page=${requestedPage}&limit=25`, { method: "GET" });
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

  async function closeRequest(request: SupportRequest) {
    setBusyId(request._id);
    setError(null);
    const result = await requestAuth<SupportRequest>(`contact/admin/${request._id}/close`, { method: "PATCH" });
    if (result.success) {
      setData((current) => current ? {
        ...current,
        requests: current.requests.map((item) => item._id === request._id ? result.data : item),
      } : current);
      showToast("Support request closed.");
    } else {
      setError(result.message);
      showToast(result.message, "error");
    }
    setBusyId(null);
  }

  return <Card>
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><CardTitle>Support inbox</CardTitle><CardDescription className="mt-1">Contact form requests saved in the support collection, newest first.</CardDescription></div>
        <Button disabled={loading} onClick={() => void load(page)} size="sm" type="button" variant="outline"><RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />Refresh requests</Button>
      </div>
    </CardHeader>
    <CardContent>
      {data && !loading && <p className="mb-3 text-xs text-muted-foreground">{data.pagination.total.toLocaleString()} support request{data.pagination.total === 1 ? "" : "s"}</p>}
      {error && <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{error}</p>}
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading support requests…</p> : data?.requests.length ? <div className="space-y-3">{data.requests.map((request) => <article className="rounded-xl border p-4" key={request._id}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><h2 className="font-semibold">{request.subject}</h2><p className="mt-1 text-sm">{request.name}</p><a className="mt-1 inline-flex items-center gap-1.5 text-sm text-primary hover:underline" href={`mailto:${request.email}`}><Mail aria-hidden="true" className="size-3.5" />{request.email}</a></div>
          <div className="flex shrink-0 flex-col items-end gap-2"><Badge variant={statusVariant(request.status)}>{request.status === "Resolved" ? "Closed" : request.status}</Badge><time className="text-xs text-muted-foreground" dateTime={request.createdAt}>{new Date(request.createdAt).toLocaleString()}</time>{request.status !== "Resolved" && <Button disabled={busyId !== null} onClick={() => void closeRequest(request)} size="sm" type="button" variant="outline">{busyId === request._id ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}Close support</Button>}</div>
        </div>
        <p className="mt-4 whitespace-pre-wrap break-words border-t pt-3 text-sm leading-6 text-muted-foreground">{request.message}</p>
      </article>)}</div> : !error && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">There are no support requests yet.</p>}
      {data && data.pagination.totalPages > 1 && <nav aria-label="Support request pages" className="mt-4 flex items-center justify-center gap-3"><Button disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} size="sm" type="button" variant="outline">Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages}</span><Button disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)} size="sm" type="button" variant="outline">Next</Button></nav>}
    </CardContent>
  </Card>;
}
