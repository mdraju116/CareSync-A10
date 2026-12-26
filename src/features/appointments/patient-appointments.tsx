"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, CalendarDays, CircleCheck, CircleX, Clock3, Download, LoaderCircle, MapPin, RefreshCw, Search, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";
import { openPrescriptionPrintWindow, printPrescriptionDocument, type PrescriptionDocumentRecord } from "@/lib/prescription-document";
import { showToast } from "@/lib/toast";
import { cn, formatDoctorName } from "@/lib/utils";
import type { PatientReviewSummary } from "@/types/reviews";

type DoctorSummary = { _id: string; name?: string; user?: { name?: string } | string; department?: { name?: string } | string | null; clinicName?: string; location?: string | { city?: string; address?: string } };
type PatientAppointment = { _id: string; doctor: DoctorSummary | string; slot?: { mode: "Online" | "In-Person" } | string | null; date: string; startTime: string; endTime: string; consultationFee: number; status: "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled"; rescheduledAt?: string; videoConsultation?: { startedAt?: string; endedAt?: string } };
type AppointmentFilter = "all" | "upcoming" | "completed" | "cancelled";

const statusVariant = { Pending: "warning", Confirmed: "success", "In-Progress": "default", Completed: "secondary", Cancelled: "outline" } as const;

function sortAppointmentsNewestFirst(appointments: PatientAppointment[]): PatientAppointment[] {
  return [...appointments].sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
}

function doctorName(doctor: PatientAppointment["doctor"]): string {
  if (typeof doctor === "string") return "Your specialist";
  const userName = typeof doctor.user === "string" ? undefined : doctor.user?.name;
  return doctor.name || userName || "Your specialist";
}

function doctorLocation(doctor: DoctorSummary): string | null {
  if (!doctor.location) return null;
  if (typeof doctor.location === "string") return doctor.location;
  return [doctor.location.address, doctor.location.city].filter(Boolean).join(", ") || null;
}

function AppointmentCard({ appointment, onCancel, cancelling, onReview, reviewed, onDownloadPrescription, downloadingPrescription }: { appointment: PatientAppointment; onCancel: (appointment: PatientAppointment) => void; cancelling: boolean; onReview: (appointment: PatientAppointment) => void; reviewed: boolean; onDownloadPrescription?: (appointment: PatientAppointment) => void; downloadingPrescription?: boolean }) {
  const doctor = appointment.doctor;
  const location = typeof doctor === "string" ? null : doctorLocation(doctor);
  const department = typeof doctor === "string" || !doctor.department || typeof doctor.department === "string" ? null : doctor.department.name;
  const mode = appointment.slot && typeof appointment.slot !== "string" ? appointment.slot.mode : null;
  return <article className="rounded-xl border p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{formatDoctorName(doctorName(doctor))}</h3>{department && <p className="mt-1 text-sm text-muted-foreground">{department}</p>}</div><div className="flex flex-wrap items-center gap-2">{appointment.status === "Completed" && mode === "Online" && onDownloadPrescription && <Button type="button" size="sm" variant="outline" disabled={downloadingPrescription} aria-label={downloadingPrescription ? "Preparing prescription download" : "Download prescription"} onClick={() => onDownloadPrescription(appointment)}>{downloadingPrescription ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Download aria-hidden="true" className="size-4" />}Prescription</Button>}{mode === "Online" && appointment.status === "Confirmed" && !appointment.videoConsultation?.startedAt && <Badge variant="outline">Waiting for doctor</Badge>}{mode === "Online" && appointment.status === "In-Progress" && appointment.videoConsultation?.startedAt && !appointment.videoConsultation.endedAt && <Link className={buttonVariants({ size: "sm" })} href={`/dashboard/video-consultation/${appointment._id}`}>Join Consultation</Link>}{mode === "Online" && appointment.videoConsultation?.endedAt && <Badge variant="secondary">Consultation ended</Badge>}{mode && <Badge variant={mode === "Online" ? "secondary" : "outline"}>{mode === "Online" ? "Online" : "In-person"}</Badge>}<Badge variant={statusVariant[appointment.status]}>{appointment.status}</Badge>{(appointment.status === "Pending" || appointment.status === "Confirmed") && <Button size="sm" variant="destructive" disabled={cancelling} onClick={() => onCancel(appointment)}>Cancel</Button>}{appointment.status === "Completed" && (reviewed ? <Badge variant="secondary">Reviewed</Badge> : <Button size="sm" variant="outline" onClick={() => onReview(appointment)}><Star aria-hidden="true" className="size-4" />Add review</Button>)}</div></div>
    <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-[0.7fr_1.3fr]"><p className="flex flex-wrap items-center gap-2"><CalendarDays aria-hidden="true" className="size-4 text-primary" />{appointment.date}{appointment.rescheduledAt && <span className="font-semibold text-red-600 dark:text-red-400">Rescheduled by doctor</span>}</p><p className="flex items-center gap-2"><Clock3 aria-hidden="true" className="size-4 text-primary" />{appointment.startTime}–{appointment.endTime}</p>{location && <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-primary" />{location}</p>}<p>Consultation fee: ৳{appointment.consultationFee.toLocaleString()}</p></div>
  </article>;
}

export function PatientAppointments() {
  const [upcoming, setUpcoming] = useState<PatientAppointment[]>([]);
  const [completed, setCompleted] = useState<PatientAppointment[]>([]);
  const [cancelled, setCancelled] = useState<PatientAppointment[]>([]);
  const [reviewedAppointmentIds, setReviewedAppointmentIds] = useState<Set<string>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PatientAppointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<PatientAppointment | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [prescriptionDownloadId, setPrescriptionDownloadId] = useState<string | null>(null);
  const [doctorSearch, setDoctorSearch] = useState("");
  const [appointmentFilter, setAppointmentFilter] = useState<AppointmentFilter>("all");

  const loadAppointments = useCallback(async () => {
    const [upcomingResult, completedResult, cancelledResult, myReviewsResult] = await Promise.all([
      requestAuth<PatientAppointment[]>("appointments/my/upcoming", { method: "GET" }),
      requestAuth<PatientAppointment[]>("appointments/my/completed", { method: "GET" }),
      requestAuth<PatientAppointment[]>("appointments/my/cancelled", { method: "GET" }),
      requestAuth<PatientReviewSummary[]>("reviews/my", { method: "GET" }),
    ]);
    if (!upcomingResult.success || !completedResult.success || !cancelledResult.success || !myReviewsResult.success) {
      setError(!upcomingResult.success ? upcomingResult.message : !completedResult.success ? completedResult.message : !cancelledResult.success ? cancelledResult.message : !myReviewsResult.success ? myReviewsResult.message : "Your appointments could not be loaded.");
    } else {
      setUpcoming(sortAppointmentsNewestFirst(upcomingResult.data));
      setCompleted(sortAppointmentsNewestFirst(completedResult.data));
      setCancelled(sortAppointmentsNewestFirst(cancelledResult.data));
      setReviewedAppointmentIds(new Set(myReviewsResult.data.map((review) => review.appointment)));
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadAppointments(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAppointments]);

  const waitingForOnlineConsultation = upcoming.some((appointment) => {
    const mode = appointment.slot && typeof appointment.slot !== "string" ? appointment.slot.mode : null;
    return mode === "Online" && appointment.status === "Confirmed" && !appointment.videoConsultation?.startedAt;
  });
  useEffect(() => {
    if (!waitingForOnlineConsultation) return;
    const interval = window.setInterval(() => { void loadAppointments(); }, 15_000);
    return () => window.clearInterval(interval);
  }, [loadAppointments, waitingForOnlineConsultation]);

  const searchTerm = doctorSearch.trim().toLocaleLowerCase();
  const visibleUpcoming = upcoming.filter((appointment) => doctorName(appointment.doctor).toLocaleLowerCase().includes(searchTerm));
  const visibleCompleted = completed.filter((appointment) => doctorName(appointment.doctor).toLocaleLowerCase().includes(searchTerm));
  const visibleCancelled = cancelled.filter((appointment) => doctorName(appointment.doctor).toLocaleLowerCase().includes(searchTerm));

  async function cancelAppointment() {
    if (!cancelTarget) return;
    setCancelling(true);
    const result = await requestAuth<unknown>(`appointments/${cancelTarget._id}/cancel`, { method: "PATCH" });
    if (result.success) {
      setCancelTarget(null);
      showToast("Appointment cancelled.");
      await loadAppointments();
    } else {
      showToast(result.message, "error");
    }
    setCancelling(false);
  }

  function openReview(appointment: PatientAppointment) {
    setReviewTarget(appointment);
    setReviewRating(0);
    setReviewComment("");
  }

  async function submitReview() {
    if (!reviewTarget || reviewRating < 1) return;
    setSubmittingReview(true);
    const result = await requestAuth<unknown>("reviews", {
      method: "POST",
      body: JSON.stringify({ appointmentId: reviewTarget._id, rating: reviewRating, ...(reviewComment.trim() ? { comment: reviewComment.trim() } : {}) }),
    });
    if (result.success) {
      setReviewedAppointmentIds((current) => new Set(current).add(reviewTarget._id));
      setReviewTarget(null);
      showToast("Thanks for reviewing. This will show after admin approval.");
    } else {
      showToast(result.message, "error");
    }
    setSubmittingReview(false);
  }

  async function downloadPatientPrescription(appointment: PatientAppointment) {
    setPrescriptionDownloadId(appointment._id);
    const printWindow = openPrescriptionPrintWindow();
    if (!printWindow) {
      showToast("Allow pop-ups to print or save the prescription.", "error");
      setPrescriptionDownloadId(null);
      return;
    }
    const result = await requestAuth<PrescriptionDocumentRecord[] | PrescriptionDocumentRecord>(`appointments/${appointment._id}/prescription`, { method: "GET" });
    if (!result.success) {
      printWindow.close();
      showToast(result.message, "error");
    } else {
      const prescriptions = Array.isArray(result.data) ? result.data : [result.data];
      const patient = prescriptions[0]?.patient;
      const patientName = patient && typeof patient !== "string" ? patient.name || "Patient" : "Patient";
      printPrescriptionDocument(printWindow, {
        appointmentId: appointment._id,
        date: appointment.date,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        patientName,
        prescriptions,
      });
      showToast("Print dialog opened. Choose Save as PDF to download the prescription.");
    }
    setPrescriptionDownloadId(null);
  }

  return <div className="space-y-6">
    <Card><CardContent className="grid gap-4 pt-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
      <label className="grid gap-1.5 text-sm font-medium">Search by doctor<div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" onChange={(event) => setDoctorSearch(event.target.value)} placeholder="Enter doctor name" type="search" value={doctorSearch} /></div></label>
      <label className="grid gap-1.5 text-sm font-medium">Appointment status<select aria-label="Filter appointments by status" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" onChange={(event) => setAppointmentFilter(event.target.value as AppointmentFilter)} value={appointmentFilter}><option value="all">All appointments</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
    </CardContent></Card>
    {(appointmentFilter === "all" || appointmentFilter === "upcoming") && <Card><CardHeader className="flex-row items-start justify-between gap-4"><div className="flex flex-col gap-1.5"><CardTitle className="inline-flex w-fit items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-primary"><CalendarClock aria-hidden="true" className="size-4" />Upcoming appointments</CardTitle><CardDescription>Your scheduled visits and their current status.</CardDescription></div><Badge aria-label={`${visibleUpcoming.length} upcoming appointments`} className="min-w-8 justify-center tabular-nums" variant="outline">{visibleUpcoming.length}</Badge></CardHeader><CardContent>
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading your appointments…</p> : visibleUpcoming.length ? <div className="space-y-3">{visibleUpcoming.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={setCancelTarget} cancelling={cancelling && cancelTarget?._id === appointment._id} onReview={openReview} reviewed={reviewedAppointmentIds.has(appointment._id)} />)}</div> : doctorSearch.trim() ? <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No appointments match this doctor search.</p> : <div className="rounded-xl border border-dashed p-6 text-center"><p className="font-medium">No upcoming appointments</p><p className="mt-1 text-sm text-muted-foreground">Book a visit with a specialist to see it here.</p><Link href="/doctors" className={buttonVariants({ variant: "outline", className: "mt-4" })}>Find a specialist</Link></div>}
    </CardContent></Card>}
    {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    {(appointmentFilter === "all" || appointmentFilter === "completed") && <Card><CardHeader className="flex-row items-start justify-between gap-4"><div className="flex flex-col gap-1.5"><CardTitle className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-600 dark:text-emerald-400"><CircleCheck aria-hidden="true" className="size-4" />Completed appointments</CardTitle><CardDescription>Your previous completed consultations.</CardDescription></div><Badge aria-label={`${visibleCompleted.length} completed appointments`} className="min-w-8 justify-center tabular-nums" variant="outline">{visibleCompleted.length}</Badge></CardHeader><CardContent>
      {loading ? <p className="text-sm text-muted-foreground">Loading visit history…</p> : visibleCompleted.length ? <div className="space-y-3">{visibleCompleted.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={setCancelTarget} cancelling={false} onReview={openReview} reviewed={reviewedAppointmentIds.has(appointment._id)} onDownloadPrescription={downloadPatientPrescription} downloadingPrescription={prescriptionDownloadId === appointment._id} />)}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{doctorSearch.trim() ? "No appointments match this doctor search." : "Completed visits will appear here."}</p>}
      {!loading && error && <button type="button" onClick={() => void loadAppointments()} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-3")}><RefreshCw aria-hidden="true" className="mr-2 size-4" />Try again</button>}
    </CardContent></Card>}
    {(appointmentFilter === "all" || appointmentFilter === "cancelled") && <Card><CardHeader className="flex-row items-start justify-between gap-4"><div className="flex flex-col gap-1.5"><CardTitle className="inline-flex w-fit items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-destructive"><CircleX aria-hidden="true" className="size-4" />Cancelled appointments</CardTitle><CardDescription>Visits you have cancelled.</CardDescription></div><Badge aria-label={`${visibleCancelled.length} cancelled appointments`} className="min-w-8 justify-center tabular-nums" variant="outline">{visibleCancelled.length}</Badge></CardHeader><CardContent>
      {loading ? <p className="text-sm text-muted-foreground">Loading cancellation history…</p> : visibleCancelled.length ? <div className="space-y-3">{visibleCancelled.map((appointment) => <AppointmentCard key={appointment._id} appointment={appointment} onCancel={setCancelTarget} cancelling={false} onReview={openReview} reviewed={reviewedAppointmentIds.has(appointment._id)} />)}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{doctorSearch.trim() ? "No appointments match this doctor search." : "Cancelled appointments will appear here."}</p>}
    </CardContent></Card>}
    <Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open && !cancelling) setCancelTarget(null); }}>
      <DialogContent>
        <DialogTitle>Cancel appointment?</DialogTitle>
        <DialogDescription>This will cancel the visit and release its slot. Any completed payment remains recorded as paid; this action does not issue a refund.</DialogDescription>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" disabled={cancelling} onClick={() => setCancelTarget(null)}>Keep appointment</Button><Button variant="destructive" disabled={cancelling} onClick={() => void cancelAppointment()}>{cancelling ? "Cancelling…" : "Cancel appointment"}</Button></div>
      </DialogContent>
    </Dialog>
    <Dialog open={Boolean(reviewTarget)} onOpenChange={(open) => { if (!open && !submittingReview) setReviewTarget(null); }}>
      <DialogContent>
        <DialogTitle>Review your appointment</DialogTitle>
        <DialogDescription>Rate your completed visit with {reviewTarget ? formatDoctorName(doctorName(reviewTarget.doctor)) : "your specialist"}. You can add an optional comment.</DialogDescription>
        <div aria-label="Appointment rating" className="mt-5 flex gap-2" role="group">
          {[1, 2, 3, 4, 5].map((rating) => <button key={rating} type="button" aria-label={`${rating} star${rating === 1 ? "" : "s"}`} aria-pressed={reviewRating === rating} onClick={() => setReviewRating(rating)} className="rounded-md p-1 text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Star aria-hidden="true" className={cn("size-8", rating <= reviewRating ? "fill-current" : "fill-transparent")} /></button>)}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{reviewRating ? `${reviewRating} out of 5 stars` : "Choose a rating from 1 to 5 stars."}</p>
        <label className="mt-4 grid gap-1.5 text-sm font-medium">Comment (optional)<textarea value={reviewComment} maxLength={2000} onChange={(event) => setReviewComment(event.target.value)} className="min-h-28 rounded-lg border border-input bg-background p-3 text-sm" placeholder="Share what you thought about your visit." /></label>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" disabled={submittingReview} onClick={() => setReviewTarget(null)}>Close</Button><Button disabled={submittingReview || reviewRating < 1} onClick={() => void submitReview()}>{submittingReview ? "Submitting…" : "Submit review"}</Button></div>
      </DialogContent>
    </Dialog>
  </div>;
}
