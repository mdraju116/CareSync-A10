"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleDollarSign, LoaderCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type AppointmentSummary = { _id: string; date?: string; startTime?: string; endTime?: string; status?: string; doctor?: { specialty?: string; registrationNumber?: string; clinicName?: string } | string };
type Transaction = { _id: string; tranId: string; bankTransactionId?: string; amount: number; currency: string; status: "Pending" | "Paid" | "Failed" | "Cancelled"; paidAt?: string; createdAt: string; patient: { name?: string; email?: string } | string; appointment: AppointmentSummary | string };
type TransactionsResponse = { transactions: Transaction[]; pagination: { page: number; limit: number; total: number; totalPages: number } };
type AdminAnalytics = { totalRevenue: number; paidAppointments: number };

function idOf(value: string | { _id: string } | null | undefined): string {
  if (!value) return "Unavailable";
  return typeof value === "string" ? value : value._id;
}

export function AdminTransactions() {
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    const [transactionResult, analyticsResult] = await Promise.all([
      requestAuth<TransactionsResponse>(`payments/admin?page=${requestedPage}&limit=25`, { method: "GET" }),
      requestAuth<AdminAnalytics>("analytics/admin", { method: "GET" }),
    ]);
    if (!transactionResult.success || !analyticsResult.success) {
      setError(!transactionResult.success ? transactionResult.message : !analyticsResult.success ? analyticsResult.message : "Audit data could not be loaded.");
    } else {
      setData(transactionResult.data); setAnalytics(analyticsResult.data); setError(null);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(page); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, page]);

  return <Card><CardHeader><CardTitle>Transaction audit</CardTitle><CardDescription>Payment references and backend-verified transaction statuses.</CardDescription></CardHeader><CardContent>
    {analytics && <div className="mb-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border p-4"><p className="flex items-center gap-2 text-sm text-muted-foreground"><CircleDollarSign className="size-4 text-primary" />Global paid revenue</p><p className="mt-2 text-xl font-semibold">BDT {analytics.totalRevenue.toLocaleString()}</p></div><div className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">Paid appointments</p><p className="mt-2 text-xl font-semibold">{analytics.paidAppointments.toLocaleString()}</p></div></div>}
    {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading transactions…</p> : data?.transactions.length ? <div className="space-y-3">{data.transactions.map((transaction) => {
      const patient = typeof transaction.patient === "string" ? null : transaction.patient;
      const appointment = typeof transaction.appointment === "string" ? null : transaction.appointment;
      const doctor = appointment && typeof appointment.doctor !== "string" ? appointment.doctor : null;
      const dateLabel = appointment?.date
        ? `Appointment: ${appointment.date}${appointment.startTime ? ` · ${appointment.startTime}${appointment.endTime ? `–${appointment.endTime}` : ""}` : ""}`
        : `Transaction date: ${new Date(transaction.paidAt || transaction.createdAt).toLocaleDateString()}`;
      const statusVariant = transaction.status === "Paid" ? "success" : transaction.status === "Failed" ? "destructive" : transaction.status === "Pending" ? "warning" : "outline";
      const statusLabel = transaction.status === "Failed" ? "Payment failed" : transaction.status;
      return <details key={transaction._id} className="group rounded-xl border p-4"><summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3"><span className="min-w-0"><span className="block truncate font-medium">{transaction.tranId}</span><span className="mt-1 block text-xs text-muted-foreground">{patient?.name || patient?.email || "Patient unavailable"}</span><span className="mt-1 block text-xs text-muted-foreground">{dateLabel}</span></span><span className="flex items-center gap-3"><span className="font-semibold">{transaction.currency} {transaction.amount.toLocaleString()}</span><Badge variant={statusVariant}>{statusLabel}</Badge></span></summary>
        <div className="mt-4 grid gap-2 border-t pt-4 text-sm sm:grid-cols-2"><p><span className="text-muted-foreground">Payment record:</span> {transaction._id}</p><p><span className="text-muted-foreground">Booking reference:</span> {idOf(transaction.appointment)}</p>{patient?.email && <p><span className="text-muted-foreground">Patient email:</span> {patient.email}</p>}<p><span className="text-muted-foreground">Transaction reference:</span> {transaction.tranId}</p><p><span className="text-muted-foreground">Bank reference:</span> {transaction.bankTransactionId || "Not supplied"}</p><p><span className="text-muted-foreground">Created:</span> {new Date(transaction.createdAt).toLocaleString()}</p>{transaction.paidAt && <p><span className="text-muted-foreground">Paid:</span> {new Date(transaction.paidAt).toLocaleString()}</p>}{appointment?.date && <p><span className="text-muted-foreground">Appointment:</span> {appointment.date}{appointment.startTime ? ` · ${appointment.startTime}–${appointment.endTime || ""}` : ""}</p>}{doctor && <p><span className="text-muted-foreground">Doctor:</span> {doctor.specialty || "Specialist"}{doctor.registrationNumber ? ` · ${doctor.registrationNumber}` : ""}</p>}{appointment?.status && <p><span className="text-muted-foreground">Appointment status:</span> {appointment.status}</p>}</div>
      </details>;
    })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No payment transactions have been recorded.</p>}
    {data?.pagination.totalPages && data.pagination.totalPages > 1 ? <nav aria-label="Transaction pages" className="mt-4 flex items-center justify-center gap-3"><Button type="button" variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages} · {data.pagination.total} records</span><Button type="button" variant="outline" size="sm" disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button></nav> : data && <p className="mt-3 text-center text-xs text-muted-foreground">{data.pagination.total} transaction record{data.pagination.total === 1 ? "" : "s"}</p>}
    {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load(page)}><RefreshCw className="size-4" />Refresh audit</Button>}
  </CardContent></Card>;
}
