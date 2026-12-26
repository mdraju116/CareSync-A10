"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CalendarDays, CalendarX, LoaderCircle, RefreshCw, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type DoctorPaidAppointments = {
  doctorId: string;
  name: string;
  specialty: string;
  registrationNumber: string;
  status: "Pending" | "Approved" | "Rejected" | "Suspended";
  paidAppointments: number;
};

type AdminAnalyticsResponse = {
  totalAppointments: number;
  activeAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  paidAppointmentsByDoctor: DoctorPaidAppointments[];
};

export function AdminPaidAppointments() {
  const [doctors, setDoctors] = useState<DoctorPaidAppointments[]>([]);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [activeAppointments, setActiveAppointments] = useState(0);
  const [completedAppointments, setCompletedAppointments] = useState(0);
  const [cancelledAppointments, setCancelledAppointments] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await requestAuth<AdminAnalyticsResponse>("analytics/admin", { method: "GET" });
    if (result.success) {
      setDoctors(result.data.paidAppointmentsByDoctor);
      setTotalAppointments(result.data.totalAppointments);
      setActiveAppointments(result.data.activeAppointments);
      setCompletedAppointments(result.data.completedAppointments);
      setCancelledAppointments(result.data.cancelledAppointments);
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
      <CardHeader><CardTitle>Appointment totals</CardTitle><CardDescription>All appointment records by current status.</CardDescription></CardHeader>
      <CardContent>
        {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading appointment totals…</p> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><UsersRound aria-hidden="true" className="size-4 text-primary" />Total appointments</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{totalAppointments.toLocaleString()}</p>
          </article>
          <article className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarCheck aria-hidden="true" className="size-4 text-emerald-500" />Completed appointments</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{completedAppointments.toLocaleString()}</p>
          </article>
          <article className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays aria-hidden="true" className="size-4 text-primary" />Active appointments</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{activeAppointments.toLocaleString()}</p>
          </article>
          <article className="rounded-xl border bg-background p-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarX aria-hidden="true" className="size-4 text-destructive" />Cancelled appointments</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{cancelledAppointments.toLocaleString()}</p>
          </article>
        </div>}
      </CardContent>
    </Card>
    <Card>
    <CardHeader>
      <CardTitle>Paid appointments by doctor</CardTitle>
      <CardDescription>Count of backend-verified paid appointments for each doctor.</CardDescription>
    </CardHeader>
    <CardContent>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {loading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading doctor appointment counts…</p>
      ) : doctors.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doctor) => (
            <article key={doctor.doctorId} className="rounded-xl border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{doctor.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{doctor.specialty}</p>
                </div>
                <Badge variant={doctor.status === "Approved" ? "success" : doctor.status === "Pending" ? "warning" : "outline"}>{doctor.status}</Badge>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3 border-t pt-3">
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays aria-hidden="true" className="size-4 text-primary" />Paid appointments</p>
                <p className="text-2xl font-semibold tabular-nums">{doctor.paidAppointments.toLocaleString()}</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Registration: {doctor.registrationNumber}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No doctor records are available.</p>
      )}
      {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load()}><RefreshCw aria-hidden="true" className="size-4" />Refresh counts</Button>}
    </CardContent>
    </Card>
  </div>;
}
