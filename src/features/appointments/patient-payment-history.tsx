"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, LoaderCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { downloadPaymentInvoice } from "@/lib/payment-invoice";
import { cn, formatDoctorName } from "@/lib/utils";

type PatientPayment = {
  _id: string;
  appointment: string | { _id: string; doctor?: { user?: { name?: string } | string; registrationNumber?: string } | string | null };
  tranId: string;
  bankTransactionId?: string;
  amount: number;
  currency: string;
  status: "Pending" | "Paid" | "Failed" | "Cancelled";
  paidAt?: string;
  createdAt: string;
};

export function PatientPaymentHistory() {
  const [payments, setPayments] = useState<PatientPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    const result = await requestAuth<PatientPayment[]>("payments/my", { method: "GET" });
    if (result.success) { setPayments(result.data); setError(null); }
    else setError(result.message);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadPayments(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPayments]);

  return <Card>
    <CardHeader><CardTitle>Payment history</CardTitle><CardDescription>Transaction records and booking references linked to your account.</CardDescription></CardHeader>
    <CardContent>
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading payment history…</p> : payments.length ? <div className="space-y-3">{payments.map((payment) => {
        const bookingId = typeof payment.appointment === "string" ? payment.appointment : payment.appointment._id;
        const doctor = typeof payment.appointment === "string" ? null : payment.appointment.doctor;
        const doctorName = doctor && typeof doctor !== "string" && doctor.user && typeof doctor.user !== "string" ? doctor.user.name : undefined;
        const variant = payment.status === "Paid" ? "success" : payment.status === "Failed" ? "destructive" : payment.status === "Pending" ? "warning" : "outline";
        const statusLabel = payment.status === "Failed" ? "Payment failed" : payment.status;
        return <article key={payment._id} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="min-w-0"><p className="font-medium">Transaction {payment.tranId}</p>{doctorName && <p className="mt-1 text-sm text-muted-foreground">{formatDoctorName(doctorName)}</p>}<p className="mt-1 truncate text-sm text-muted-foreground">Booking reference: {bookingId}</p>{payment.bankTransactionId && <p className="mt-1 text-xs text-muted-foreground">Bank reference: {payment.bankTransactionId}</p>}<p className="mt-1 text-xs text-muted-foreground">{new Date(payment.paidAt || payment.createdAt).toLocaleDateString()}</p></div>
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end"><p className="font-semibold">{payment.currency} {payment.amount.toLocaleString()}</p><Badge variant={variant}>{statusLabel}</Badge>{payment.status === "Paid" && <button type="button" onClick={() => downloadPaymentInvoice({ transactionId: payment.tranId, bookingReference: bookingId, doctorName, doctorRegistrationNumber: doctor && typeof doctor !== "string" ? doctor.registrationNumber : undefined, bankTransactionId: payment.bankTransactionId, amount: payment.amount, currency: payment.currency, paidAt: payment.paidAt, createdAt: payment.createdAt })} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium hover:bg-muted"><Download aria-hidden="true" className="size-3.5" />Download invoice</button>}</div>
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Payment records will appear here when you start a payment.</p>}
      {error && <div role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}<button type="button" onClick={() => void loadPayments()} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "ml-2")}><RefreshCw aria-hidden="true" className="mr-2 size-4" />Try again</button></div>}
    </CardContent>
  </Card>;
}
