"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type OperatorTransaction = {
  _id: string;
  tranId: string;
  bankTransactionId?: string;
  amount: number;
  currency: string;
  status: "Pending" | "Paid" | "Failed" | "Cancelled";
  paidAt?: string;
  createdAt: string;
  patient: { name?: string; email?: string } | string;
  appointment: { _id: string; date?: string; startTime?: string; endTime?: string; status?: string } | string;
};

type TransactionsResponse = {
  transactions: OperatorTransaction[];
  pagination: { page: number; total: number; totalPages: number };
};

function idOf(value: string | { _id: string }): string {
  return typeof value === "string" ? value : value._id;
}

function appointmentDate(transaction: OperatorTransaction): string {
  return typeof transaction.appointment === "string" ? "" : transaction.appointment.date ?? "";
}

function appointmentTime(transaction: OperatorTransaction): string {
  return typeof transaction.appointment === "string" ? "" : transaction.appointment.startTime ?? "";
}

function sortTransactionsByAppointmentDateNewestFirst(transactions: OperatorTransaction[]): OperatorTransaction[] {
  return [...transactions].sort((a, b) =>
    appointmentDate(b).localeCompare(appointmentDate(a)) ||
    appointmentTime(b).localeCompare(appointmentTime(a)) ||
    (b.paidAt || b.createdAt).localeCompare(a.paidAt || a.createdAt),
  );
}

export function OperatorPaymentHistory() {
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    setLoading(true);
    const result = await requestAuth<TransactionsResponse>(`payments/operator?page=${requestedPage}&limit=25`, { method: "GET" });
    if (result.success) {
      setData({ ...result.data, transactions: sortTransactionsByAppointmentDateNewestFirst(result.data.transactions) });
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointment transactions</CardTitle>
        <CardDescription>Payment records for appointments in your practice.</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {loading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading transactions…</p>
        ) : data?.transactions.length ? (
          <div className="space-y-3">
            {data.transactions.map((transaction) => {
              const patient = typeof transaction.patient === "string" ? null : transaction.patient;
              const appointment = typeof transaction.appointment === "string" ? null : transaction.appointment;
              const statusVariant = transaction.status === "Paid" ? "success" : transaction.status === "Failed" ? "destructive" : transaction.status === "Pending" ? "warning" : "outline";
              const statusLabel = transaction.status === "Failed" ? "Payment failed" : transaction.status;
              return (
                <article key={transaction._id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{transaction.tranId}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{patient?.name || patient?.email || "Patient unavailable"}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-semibold">{transaction.currency} {transaction.amount.toLocaleString()}</p>
                      <Badge variant={statusVariant}>{statusLabel}</Badge>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-1 border-t pt-3 text-xs text-muted-foreground sm:grid-cols-2">
                    <p>Appointment: {appointment?.date || "Unavailable"}{appointment?.startTime ? ` · ${appointment.startTime}–${appointment.endTime || ""}` : ""}</p>
                    <p>Appointment status: {appointment?.status || "Unavailable"}</p>
                    <p>Booking reference: {idOf(transaction.appointment)}</p>
                    <p>Bank reference: {transaction.bankTransactionId || "Not supplied"}</p>
                    <p>Created: {new Date(transaction.createdAt).toLocaleString()}</p>
                    {transaction.paidAt && <p>Paid: {new Date(transaction.paidAt).toLocaleString()}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Payment transactions for your appointments will appear here.</p>
        )}
        {data && data.pagination.totalPages > 1 && (
          <nav aria-label="Doctor transaction pages" className="mt-4 flex items-center justify-center gap-3">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </nav>
        )}
        {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load(page)}><RefreshCw aria-hidden="true" className="size-4" />Refresh transactions</Button>}
      </CardContent>
    </Card>
  );
}
