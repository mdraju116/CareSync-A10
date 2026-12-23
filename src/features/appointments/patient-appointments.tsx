"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock3, Download, LoaderCircle, MapPin, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { downloadPaymentInvoice } from "@/lib/payment-invoice";
import { cn, formatDoctorName } from "@/lib/utils";

type DoctorSummary = {
  _id: string;
  name?: string;
  specialty?: string;
  clinicName?: string;
  location?: string | { city?: string; address?: string };
};

type PatientAppointment = {
  _id: string;
  doctor: DoctorSummary | string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  status: "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled";
};

type PatientPayment = {
  _id: string;
  appointment: string | { _id: string };
  tranId: string;
  bankTransactionId?: string;
  amount: number;
  currency: string;
  status: "Pending" | "Paid" | "Failed" | "Cancelled";
  paidAt?: string;
  createdAt: string;
};

const statusVariant = {
  Pending: "warning",
  Confirmed: "success",
  "In-Progress": "default",
  Completed: "secondary",
  Cancelled: "outline",
} as const;

function doctorName(doctor: PatientAppointment["doctor"]): string {
  return typeof doctor === "string" ? "Your specialist" : doctor.name || "Your specialist";
}

function doctorLocation(doctor: DoctorSummary): string | null {
  if (!doctor.location) return null;
  if (typeof doctor.location === "string") return doctor.location;
  return [doctor.location.address, doctor.location.city].filter(Boolean).join(", ") || null;
}

function AppointmentCard({ appointment, onCancel, cancelling }: {
  appointment: PatientAppointment;
  onCancel: (appointment: PatientAppointment) => void;
  cancelling: boolean;
}) {
  const doctor = appointment.doctor;
  const location = typeof doctor === "string" ? null : doctorLocation(doctor);
  const canCancel = appointment.status === "Pending" || appointment.status === "Confirmed";

  return (
    <article className="rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{formatDoctorName(doctorName(doctor))}</h3>
          {typeof doctor !== "string" && <p className="mt-1 text-sm text-muted-foreground">{doctor.specialty || "Specialist"}</p>}
        </div>
        <Badge variant={statusVariant[appointment.status]}>{appointment.status}</Badge>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <p className="flex items-center gap-2"><CalendarDays aria-hidden="true" className="size-4 text-primary" />{appointment.date}</p>
        <p className="flex items-center gap-2"><Clock3 aria-hidden="true" className="size-4 text-primary" />{appointment.startTime}–{appointment.endTime}</p>
        {location && <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{location}</p>}
        <p>Consultation fee: ৳{appointment.consultationFee.toLocaleString()}</p>
      </div>
      {canCancel && <button type="button" disabled={cancelling} onClick={() => onCancel(appointment)} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4 text-destructive hover:text-destructive")}>
        {cancelling ? <><LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />Cancelling…</> : "Cancel appointment"}
      </button>}
    </article>
  );
}

export function PatientAppointments() {
  const [upcoming, setUpcoming] = useState<PatientAppointment[]>([]);
  const [completed, setCompleted] = useState<PatientAppointment[]>([]);
  const [payments, setPayments] = useState<PatientPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    const [upcomingResult, completedResult, paymentsResult] = await Promise.all([
      requestAuth<PatientAppointment[]>("appointments/my/upcoming", { method: "GET" }),
      requestAuth<PatientAppointment[]>("appointments/my/completed", { method: "GET" }),
      requestAuth<PatientPayment[]>("payments/my", { method: "GET" }),
    ]);
    if (!upcomingResult.success || !completedResult.success || !paymentsResult.success) {
      setError(!upcomingResult.success ? upcomingResult.message : !completedResult.success ? completedResult.message : !paymentsResult.success ? paymentsResult.message : "Your records could not be loaded.");
    } else {
      setUpcoming(upcomingResult.data);
      setCompleted(completedResult.data);
      setPayments(paymentsResult.data);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadAppointments(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAppointments]);

  async function cancelAppointment(appointment: PatientAppointment) {
    setCancellingId(appointment._id);
    setError(null);
    const result = await requestAuth<PatientAppointment>(`appointments/${appointment._id}/cancel`, { method: "PATCH" });
    if (result.success) {
      setUpcoming((current) => current.map((item) => item._id === appointment._id ? { ...item, status: result.data.status } : item));
    } else {
      setError(result.message);
    }
    setCancellingId(null);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upcoming appointments</CardTitle>
          <CardDescription>Your scheduled visits and their current status.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading your appointments…</p> : upcoming.length ? <div className="space-y-3">{upcoming.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={cancelAppointment} cancelling={cancellingId === appointment._id} />)}</div> : <div className="rounded-xl border border-dashed p-6 text-center"><p className="font-medium">No upcoming appointments</p><p className="mt-1 text-sm text-muted-foreground">Book a visit with a specialist to see it here.</p><Link href="/doctors" className={buttonVariants({ variant: "outline", className: "mt-4" })}>Find a specialist</Link></div>}
        </CardContent>
      </Card>
      {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <Card>
        <CardHeader>
          <CardTitle>Completed appointments</CardTitle>
          <CardDescription>Your previous completed consultations.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-sm text-muted-foreground">Loading visit history…</p> : completed.length ? <div className="space-y-3">{completed.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={cancelAppointment} cancelling={false} />)}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Completed visits will appear here.</p>}
          {!loading && error && <button type="button" onClick={() => void loadAppointments()} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-3")}><RefreshCw aria-hidden="true" className="mr-2 size-4" />Try again</button>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
          <CardDescription>Transaction records and booking references linked to your account.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-sm text-muted-foreground">Loading payment history…</p> : payments.length ? <div className="space-y-3">{payments.map((payment) => {
            const bookingId = typeof payment.appointment === "string" ? payment.appointment : payment.appointment._id;
            const statusVariant = payment.status === "Paid" ? "success" : payment.status === "Pending" ? "warning" : "outline";
            return <article key={payment._id} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div className="min-w-0">
                <p className="font-medium">Transaction {payment.tranId}</p>
                <p className="mt-1 truncate text-sm text-muted-foreground">Booking reference: {bookingId}</p>
                {payment.bankTransactionId && <p className="mt-1 text-xs text-muted-foreground">Bank reference: {payment.bankTransactionId}</p>}
                <p className="mt-1 text-xs text-muted-foreground">{new Date(payment.paidAt || payment.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                <p className="font-semibold">{payment.currency} {payment.amount.toLocaleString()}</p>
                <Badge variant={statusVariant}>{payment.status}</Badge>
                {payment.status === "Paid" && <button type="button" onClick={() => downloadPaymentInvoice({ transactionId: payment.tranId, bookingReference: bookingId, bankTransactionId: payment.bankTransactionId, amount: payment.amount, currency: payment.currency, paidAt: payment.paidAt, createdAt: payment.createdAt })} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium hover:bg-muted"><Download aria-hidden="true" className="size-3.5" />Download invoice</button>}
              </div>
            </article>;
          })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Payment records will appear here when you start a payment.</p>}
          <p className="mt-4 text-xs text-muted-foreground">Payment records are shown from the backend. Downloadable invoices are being added in a later step.</p>
        </CardContent>
      </Card>
    </div>
  );
}
