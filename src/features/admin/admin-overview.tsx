"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, CalendarDays, HeartPulse, LifeBuoy, LoaderCircle, RefreshCw, Star, Users, UserRound, UserRoundCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

type AdminAnalytics = { totalUsers: number; totalApprovedDoctors: number; totalAppointments: number; activeAppointments: number; totalRevenue: number; paidAppointments: number; monthlyAppointments: { month: string; appointments: number }[]; topSpecialties: { specialty: string; appointments: number }[]; paidAppointmentsByDoctor: { doctorId: string; name: string; specialty: string; status: string; paidAppointments: number }[] };
type DoctorApplication = { _id: string; user: { name: string; email: string; phone?: string } | string; specialty: string; qualifications: string[]; registrationNumber: string; consultationFee: number; location: { city: string; address: string }; clinicName?: string; status: "Pending" | "Approved" | "Rejected" | "Suspended"; isVerified: boolean; createdAt: string; department?: { name: string } };
type AdminSupportPage = { requests: { status: "Open" | "In-Progress" | "Resolved" }[]; pagination: { page: number; totalPages: number } };
type AdminReviewPage = { pagination: { total: number } };
const statuses = ["Pending", "Approved", "Rejected", "Suspended"] as const;

async function loadOpenSupportRequestCount(): Promise<{ success: true; data: number } | { success: false; message: string }> {
  const firstPage = await requestAuth<AdminSupportPage>("contact/admin?page=1&limit=100", { method: "GET" });
  if (!firstPage.success) return { success: false, message: firstPage.message };

  const requests = [...firstPage.data.requests];
  for (let page = 2; page <= firstPage.data.pagination.totalPages; page += 5) {
    const pageResults = await Promise.all(Array.from({ length: Math.min(5, firstPage.data.pagination.totalPages - page + 1) }, (_, index) =>
      requestAuth<AdminSupportPage>(`contact/admin?page=${page + index}&limit=100`, { method: "GET" }),
    ));
    const failedPage = pageResults.find((result) => !result.success);
    if (failedPage && !failedPage.success) return { success: false, message: failedPage.message };
    for (const result of pageResults) if (result.success) requests.push(...result.data.requests);
  }

  return { success: true, data: requests.filter((request) => request.status === "Open").length };
}

export function AdminOverview() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [applications, setApplications] = useState<DoctorApplication[]>([]);
  const [pendingDoctorCount, setPendingDoctorCount] = useState(0);
  const [pendingSupportCount, setPendingSupportCount] = useState(0);
  const [pendingReviewCount, setPendingReviewCount] = useState(0);
  const [filter, setFilter] = useState<(typeof statuses)[number]>("Pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const applicationsRequest = requestAuth<DoctorApplication[]>(`doctors/admin/applications?status=${filter}`, { method: "GET" });
    const pendingApplicationsRequest = filter === "Pending" ? applicationsRequest : requestAuth<DoctorApplication[]>("doctors/admin/applications?status=Pending", { method: "GET" });
    const [analyticsResult, applicationsResult, pendingApplicationsResult, supportResult, reviewsResult] = await Promise.all([
      requestAuth<AdminAnalytics>("analytics/admin", { method: "GET" }),
      applicationsRequest,
      pendingApplicationsRequest,
      loadOpenSupportRequestCount(),
      requestAuth<AdminReviewPage>("reviews/admin/requests?page=1&limit=1", { method: "GET" }),
    ]);
    if (!analyticsResult.success || !applicationsResult.success || !pendingApplicationsResult.success || !supportResult.success || !reviewsResult.success) {
      setError(!analyticsResult.success ? analyticsResult.message : !applicationsResult.success ? applicationsResult.message : !pendingApplicationsResult.success ? pendingApplicationsResult.message : !supportResult.success ? supportResult.message : !reviewsResult.success ? reviewsResult.message : "Admin data could not be loaded.");
    } else {
      setAnalytics(analyticsResult.data);
      setApplications(applicationsResult.data);
      setPendingDoctorCount(pendingApplicationsResult.data.length);
      setPendingSupportCount(supportResult.data);
      setPendingReviewCount(reviewsResult.data.pagination.total);
      setError(null);
    }
    setLoading(false);
  }, [filter]);
  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function updateApplication(doctor: DoctorApplication, operation: "status" | "verification", value: string | boolean) {
    setBusyId(doctor._id); setError(null);
    const result = await requestAuth<DoctorApplication>(`doctors/${doctor._id}/${operation}`, { method: "PATCH", body: JSON.stringify(operation === "status" ? { status: value } : { isVerified: value }) });
    if (result.success) { showToast(operation === "status" ? `Application ${String(value).toLowerCase()}.` : `Verification badge ${value ? "enabled" : "removed"}.`); await load(); }
    else showToast(result.message, "error");
    setBusyId(null);
  }

  return <div className="space-y-6">
    {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    <Card>
      <CardHeader>
        <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><HeartPulse aria-hidden="true" className="size-5" /></span>
        <CardTitle>Platform review</CardTitle>
        <CardDescription>Review doctor applications and platform activity from this dashboard.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[{ label: "Active users", value: analytics?.totalUsers, icon: Users }, { label: "Approved doctors", value: analytics?.totalApprovedDoctors, icon: UserRoundCheck }, { label: "Total appointments", value: analytics?.totalAppointments, icon: CalendarDays }, { label: "Pending doctors", value: pendingDoctorCount, icon: UserRound }, { label: "Pending support requests", value: pendingSupportCount, icon: LifeBuoy }, { label: "Pending review requests", value: pendingReviewCount, icon: Star }].map(({ label, value, icon: Icon }) => <div className="rounded-xl border bg-background p-4" key={label}><p className="flex items-center gap-2 text-sm text-muted-foreground"><Icon aria-hidden="true" className="size-4 text-primary" />{label}</p><p className="mt-2 text-2xl font-semibold">{loading ? "—" : (value ?? 0).toLocaleString()}</p></div>)}</div>
      </CardContent>
    </Card>
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <div><CardTitle>Top specialists</CardTitle><CardDescription>Ranked by verified paid appointments.</CardDescription></div>
        <span className="grid size-10 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"><Award aria-hidden="true" className="size-5" /></span>
      </CardHeader>
      <CardContent>
        {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading specialist rankings…</p> : (() => {
          const topSpecialists = (analytics?.paidAppointmentsByDoctor || []).filter((doctor) => doctor.status === "Approved" && doctor.paidAppointments > 0).slice(0, 3);
          return topSpecialists.length ? <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{topSpecialists.map((doctor, index) => <li key={doctor.doctorId} className="rounded-xl border bg-background p-4">
            <div className="flex items-center justify-between gap-3"><Badge variant={index === 0 ? "success" : "outline"}>#{index + 1} standing</Badge><span className="text-xs font-medium text-muted-foreground">{doctor.paidAppointments.toLocaleString()} paid {doctor.paidAppointments === 1 ? "appointment" : "appointments"}</span></div>
            <h3 className="mt-3 font-semibold">{doctor.name}</h3><p className="mt-1 text-sm text-muted-foreground">{doctor.specialty}</p>
          </li>)}</ol> : <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">No verified paid appointments to rank yet.</p>;
        })()}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><div className="flex flex-wrap items-end justify-between gap-3"><div><CardTitle>Doctor applications</CardTitle><CardDescription>Review credentials and manage approval and verification status.</CardDescription></div><label className="grid gap-1 text-xs font-medium text-muted-foreground">Application status<select value={filter} onChange={(event) => setFilter(event.target.value as (typeof statuses)[number])} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground">{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div></CardHeader>
      <CardContent>{loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading applications…</p> : applications.length ? <div className="space-y-3">{applications.map((doctor) => { const user = typeof doctor.user === "string" ? null : doctor.user; const busy = busyId === doctor._id; return <article key={doctor._id} className="rounded-xl border p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{user?.name || "Doctor applicant"}</h3><p className="mt-1 text-sm text-muted-foreground">{user?.email || ""}{user?.phone ? ` · ${user.phone}` : ""}</p></div><Badge variant={doctor.status === "Approved" ? "success" : doctor.status === "Pending" ? "warning" : "outline"}>{doctor.status}</Badge></div>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><p><span className="text-muted-foreground">Specialty:</span> {doctor.specialty}</p><p><span className="text-muted-foreground">Department:</span> {doctor.department?.name || "Not specified"}</p><p><span className="text-muted-foreground">Registration:</span> {doctor.registrationNumber}</p><p><span className="text-muted-foreground">Consultation fee:</span> ৳{doctor.consultationFee.toLocaleString()}</p><p className="sm:col-span-2"><span className="text-muted-foreground">Qualifications:</span> {doctor.qualifications.join(", ")}</p><p className="sm:col-span-2"><span className="text-muted-foreground">Practice location:</span> {doctor.location.city} · {doctor.location.address}</p></div>
          <p className="mt-3 text-xs text-muted-foreground">No license document is stored by the current backend contract; registration number and qualifications are the available submitted credentials.</p>
          <div className="mt-4 flex flex-wrap gap-2">{doctor.status === "Pending" && <><Button size="sm" disabled={busy} onClick={() => void updateApplication(doctor, "status", "Approved")}>Approve</Button><Button size="sm" variant="destructive" disabled={busy} onClick={() => void updateApplication(doctor, "status", "Rejected")}>Reject</Button></>}{doctor.status === "Approved" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void updateApplication(doctor, "status", "Suspended")}>Suspend doctor</Button>}{doctor.status === "Suspended" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void updateApplication(doctor, "status", "Approved")}>Reactivate doctor</Button>}{doctor.status === "Approved" && <Button size="sm" variant={doctor.isVerified ? "secondary" : "outline"} disabled={busy} onClick={() => void updateApplication(doctor, "verification", !doctor.isVerified)}>{doctor.isVerified ? "Remove verification badge" : "Enable verification badge"}</Button>}</div>
        </article>; })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No {filter.toLowerCase()} doctor applications.</p>}
        {!loading && <Button type="button" variant="ghost" size="sm" className="mt-4" onClick={() => void load()}><RefreshCw className="size-4" />Refresh overview</Button>}
      </CardContent>
    </Card>
  </div>;
}
