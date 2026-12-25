"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CalendarClock, FileText, LoaderCircle, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";

type Patient = { _id: string; name?: string; email?: string; phone?: string };
type QueueItem = { _id: string; patient: Patient | string; slot?: { mode: "Online" | "In-Person" } | string | null; date: string; startTime: string; endTime: string; status: "Pending" | "Confirmed" | "In-Progress" | "Completed"; attendance: "NotMarked" | "Attended" | "NoShow"; rescheduledAt?: string; consultationNotes?: string; attachments?: { fileName: string; url: string; contentType: string; sizeBytes: number }[] };
type RescheduleSlot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "Online" | "In-Person"; isBooked: boolean };
type PrescriptionForm = { diagnosis: string; name: string; dosage: string; frequency: string; duration: string; instructions: string; notes: string };
const rescheduledAppointmentsStorageKey = "caresync-rescheduled-appointments";

function sortAppointmentsNewestFirst(appointments: QueueItem[]): QueueItem[] {
  return [...appointments].sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
}

export function OperatorQueue() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [attachment, setAttachment] = useState({ fileName: "", url: "", contentType: "application/pdf", sizeBytes: "" });
  const [prescription, setPrescription] = useState<PrescriptionForm>({ diagnosis: "", name: "", dosage: "", frequency: "", duration: "", instructions: "", notes: "" });
  const [rescheduleSlots, setRescheduleSlots] = useState<RescheduleSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [rescheduledIds, setRescheduledIds] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const upcoming = queue.filter((item) => item.status !== "Completed");
  const completed = queue.filter((item) => item.status === "Completed");

  const loadQueue = useCallback(async () => {
    const result = await requestAuth<QueueItem[]>("appointments/operator/queue", { method: "GET" });
    if (result.success) { setQueue(sortAppointmentsNewestFirst(result.data)); setError(null); }
    else setError(result.message);
    setLoading(false);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { void loadQueue(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadQueue]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedIds: unknown = JSON.parse(window.localStorage.getItem(rescheduledAppointmentsStorageKey) || "[]");
        if (Array.isArray(storedIds)) {
          setRescheduledIds(new Set(storedIds.filter((id): id is string => typeof id === "string")));
        }
      } catch {
        // Ignore unavailable or invalid browser storage; the queue still works without the marker.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function mutate(item: QueueItem, path: string, body: unknown, successMessage: string, refresh = true) {
    setBusyId(item._id); setError(null); setNotice(null);
    const result = await requestAuth<unknown>(`appointments/${item._id}/${path}`, { method: "PATCH", body: JSON.stringify(body) });
    if (result.success) { setNotice(successMessage); if (refresh) await loadQueue(); }
    else setError(result.message);
    setBusyId(null);
  }

  async function markAttendedAndComplete(item: QueueItem) {
    setBusyId(item._id); setError(null); setNotice(null);
    const attendanceResult = await requestAuth<unknown>(`appointments/${item._id}/attendance`, {
      method: "PATCH",
      body: JSON.stringify({ attendance: "Attended" }),
    });
    if (!attendanceResult.success) {
      setError(attendanceResult.message);
      setBusyId(null);
      return;
    }

    const startResult = await requestAuth<unknown>(`appointments/${item._id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ status: "In-Progress" }),
    });
    if (!startResult.success) {
      setError(startResult.message);
      await loadQueue();
      setBusyId(null);
      return;
    }

    const completeResult = await requestAuth<unknown>(`appointments/${item._id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ status: "Completed" }),
    });
    if (!completeResult.success) {
      setError(completeResult.message);
      await loadQueue();
      setBusyId(null);
      return;
    }

    setNotice("Attendance marked and appointment completed.");
    await loadQueue();
    setBusyId(null);
  }

  function openPanel(item: QueueItem, panel: "consultation" | "prescription") {
    setActivePanel(`${item._id}:${panel}`);
    setNotes(item.consultationNotes || "");
    setError(null); setNotice(null);
  }

  async function openReschedule(item: QueueItem) {
    setBusyId(item._id); setError(null); setNotice(null);
    const result = await requestAuth<RescheduleSlot[]>("slots/me", { method: "GET" });
    if (!result.success) {
      setError(result.message);
    } else {
      const currentMode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
      if (!currentMode) {
        setError("The appointment visit mode could not be determined. Refresh the queue and try again.");
      }
      const availableSlots = currentMode ? result.data.filter((slot) => !slot.isBooked && slot.mode === currentMode) : [];
      if (!availableSlots.length) {
        if (currentMode) setToast(`No ${currentMode} slot available. Please add a ${currentMode} slot first.`);
      } else {
        setRescheduleSlots(availableSlots);
        setSelectedSlotId(availableSlots[0]._id);
        setActivePanel(`${item._id}:reschedule`);
      }
    }
    setBusyId(null);
  }

  async function rescheduleAppointment(event: FormEvent<HTMLFormElement>, item: QueueItem) {
    event.preventDefault();
    if (!selectedSlotId) return;
    setBusyId(item._id); setError(null); setNotice(null);
    const result = await requestAuth<unknown>(`appointments/${item._id}/reschedule`, {
      method: "PATCH",
      body: JSON.stringify({ slotId: selectedSlotId }),
    });
    if (result.success) {
      setRescheduledIds((current) => new Set(current).add(item._id));
      try {
        const storedIds: unknown = JSON.parse(window.localStorage.getItem(rescheduledAppointmentsStorageKey) || "[]");
        const currentIds = Array.isArray(storedIds) ? storedIds.filter((id): id is string => typeof id === "string") : [];
        window.localStorage.setItem(rescheduledAppointmentsStorageKey, JSON.stringify([...new Set([...currentIds, item._id])]));
      } catch {
        // The in-memory marker still works when browser storage is unavailable.
      }
      setNotice("Appointment rescheduled. The existing appointment and payment remain in place.");
      setActivePanel(null);
      await loadQueue();
    } else {
      setError(result.message);
    }
    setBusyId(null);
  }

  async function saveConsultation(event: FormEvent<HTMLFormElement>, item: QueueItem) {
    event.preventDefault();
    const attachments = attachment.url ? [{ fileName: attachment.fileName, url: attachment.url, contentType: attachment.contentType, sizeBytes: Number(attachment.sizeBytes) }] : undefined;
    setBusyId(item._id); setError(null); setNotice(null);
    const result = await requestAuth<unknown>(`appointments/${item._id}/consultation`, { method: "PATCH", body: JSON.stringify({ consultationNotes: notes, ...(attachments ? { attachments: [...(item.attachments || []), ...attachments] } : {}) }) });
    if (result.success) { setNotice("Consultation notes saved."); setAttachment({ fileName: "", url: "", contentType: "application/pdf", sizeBytes: "" }); await loadQueue(); }
    else setError(result.message);
    setBusyId(null);
  }

  async function issuePrescription(event: FormEvent<HTMLFormElement>, item: QueueItem) {
    event.preventDefault(); setBusyId(item._id); setError(null); setNotice(null);
    const result = await requestAuth<unknown>(`appointments/${item._id}/prescription`, { method: "POST", body: JSON.stringify({ diagnosis: prescription.diagnosis, medications: [{ name: prescription.name, dosage: prescription.dosage, frequency: prescription.frequency, duration: prescription.duration, ...(prescription.instructions ? { instructions: prescription.instructions } : {}) }], ...(prescription.notes ? { notes: prescription.notes } : {}) }) });
    if (result.success) { setNotice("Prescription issued successfully."); setActivePanel(null); setPrescription({ diagnosis: "", name: "", dosage: "", frequency: "", duration: "", instructions: "", notes: "" }); }
    else setError(result.message);
    setBusyId(null);
  }

  return <div className="space-y-6">{toast && <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-amber-500/30 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-lg">{toast}</div>}<Card>
    <CardHeader><CardTitle>Upcoming appointments</CardTitle><CardDescription>Manage scheduled visits, attendance and consultation records.</CardDescription></CardHeader>
    <CardContent>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-800 dark:text-emerald-200">{notice}</p>}
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading patient queue…</p> : upcoming.length ? <div className="space-y-4">{upcoming.map((item) => {
        const patient = typeof item.patient === "string" ? null : item.patient;
        const mode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
        const isOnline = mode === "Online";
        const isInPerson = mode === "In-Person";
        const busy = busyId === item._id;
        const panel = activePanel?.startsWith(`${item._id}:`) ? activePanel.split(":")[1] : null;
        return <article key={item._id} className="rounded-xl border p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{patient?.name || "Patient"}</h3><p className="mt-1 text-sm text-muted-foreground">{patient?.email || ""}{patient?.phone ? ` · ${patient.phone}` : ""}</p></div><div className="flex flex-wrap items-center gap-2">{mode && <Badge variant={isOnline ? "secondary" : "outline"}>{isOnline ? "Online" : "In-person"}</Badge>}<Badge variant={item.status === "In-Progress" ? "default" : item.status === "Confirmed" ? "success" : "warning"}>{item.status}</Badge></div></div>
          <p className="mt-3 text-sm">{item.date} · {item.startTime}–{item.endTime}{(item.rescheduledAt || rescheduledIds.has(item._id)) && <span className="ml-2 font-semibold text-red-600 dark:text-red-400">Rescheduled</span>}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {item.status === "Pending" && <p className="w-full text-xs text-muted-foreground">Awaiting verified patient payment. This visit is not confirmed yet.</p>}
            {isInPerson && item.status === "Confirmed" && <Button size="sm" variant={item.attendance === "Attended" ? "secondary" : "default"} disabled={busy} onClick={() => void markAttendedAndComplete(item)}>Mark as Attended</Button>}
            {isOnline && item.status === "Confirmed" && <Button size="sm" disabled={busy} onClick={() => void mutate(item, "progress", { status: "In-Progress" }, "Online consultation started.")}>Start online consultation</Button>}
            {item.status === "Confirmed" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void openReschedule(item)}><CalendarClock className="size-4" />Reschedule</Button>}
            {item.status === "In-Progress" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void mutate(item, "progress", { status: "Completed" }, "Appointment marked complete.")}>Complete visit</Button>}
            <Button size="sm" variant="ghost" disabled={item.status !== "In-Progress"} onClick={() => openPanel(item, "consultation")}><FileText className="size-4" />Consultation notes</Button>
            <Button size="sm" variant="ghost" disabled={item.status !== "In-Progress"} onClick={() => openPanel(item, "prescription")}><Stethoscope className="size-4" />Prescription</Button>
          </div>
          {panel === "reschedule" && <form onSubmit={(event) => void rescheduleAppointment(event, item)} className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4">
            <h4 className="font-medium">Reschedule appointment</h4>
            <p className="text-xs text-muted-foreground">Choose an available slot. The appointment record and its paid consultation fee will stay in place.</p>
            <label className="grid gap-1.5 text-sm font-medium">Available slot
              <select required value={selectedSlotId} onChange={(event) => setSelectedSlotId(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                {rescheduleSlots.map((slot) => <option key={slot._id} value={slot._id}>{slot.date} · {slot.startTime}–{slot.endTime} · {slot.mode}</option>)}
              </select>
            </label>
            <div className="flex gap-2"><Button type="submit" size="sm" disabled={busy || !selectedSlotId}>{busy ? "Rescheduling…" : "Save new time"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setActivePanel(null)}>Keep current time</Button></div>
          </form>}
          {panel === "consultation" && <form onSubmit={(event) => void saveConsultation(event, item)} className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4">
            <h4 className="font-medium">Consultation record</h4><label className="grid gap-1.5 text-sm font-medium">Notes<textarea value={notes} maxLength={10000} onChange={(event) => setNotes(event.target.value)} className="min-h-28 rounded-lg border border-input bg-background p-3 text-sm" /></label>
            <p className="text-xs text-muted-foreground">Optional attachment: provide an existing secure file URL; this API accepts file metadata but does not upload files.</p>
            <div className="grid gap-2 sm:grid-cols-2"><Input aria-label="Attachment file name" placeholder="File name" value={attachment.fileName} onChange={(event) => setAttachment({ ...attachment, fileName: event.target.value })} /><Input aria-label="Existing secure attachment URL" type="url" placeholder="https://…" value={attachment.url} onChange={(event) => setAttachment({ ...attachment, url: event.target.value })} /><select aria-label="Attachment type" value={attachment.contentType} onChange={(event) => setAttachment({ ...attachment, contentType: event.target.value })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="application/pdf">PDF</option><option value="image/jpeg">JPEG image</option><option value="image/png">PNG image</option></select><Input aria-label="Attachment size in bytes" type="number" min="1" max={25 * 1024 * 1024} placeholder="File size in bytes" value={attachment.sizeBytes} onChange={(event) => setAttachment({ ...attachment, sizeBytes: event.target.value })} /></div>
            {attachment.url && (!attachment.fileName || !attachment.sizeBytes) && <p className="text-xs text-destructive">Enter the file name and size to attach this URL.</p>}
            <div className="flex gap-2"><Button type="submit" size="sm" disabled={busy || (Boolean(attachment.url) && (!attachment.fileName || !attachment.sizeBytes))}>{busy ? "Saving…" : "Save consultation"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setActivePanel(null)}>Close</Button></div>
          </form>}
          {panel === "prescription" && <form onSubmit={(event) => void issuePrescription(event, item)} className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4"><h4 className="font-medium">Issue prescription</h4><label className="grid gap-1.5 text-sm font-medium">Diagnosis<Input required maxLength={2000} value={prescription.diagnosis} onChange={(event) => setPrescription({ ...prescription, diagnosis: event.target.value })} /></label><div className="grid gap-2 sm:grid-cols-2"><Input required aria-label="Medication name" placeholder="Medication" maxLength={150} value={prescription.name} onChange={(event) => setPrescription({ ...prescription, name: event.target.value })} /><Input required aria-label="Dosage" placeholder="Dosage" maxLength={100} value={prescription.dosage} onChange={(event) => setPrescription({ ...prescription, dosage: event.target.value })} /><Input required aria-label="Frequency" placeholder="Frequency" maxLength={100} value={prescription.frequency} onChange={(event) => setPrescription({ ...prescription, frequency: event.target.value })} /><Input required aria-label="Duration" placeholder="Duration" maxLength={100} value={prescription.duration} onChange={(event) => setPrescription({ ...prescription, duration: event.target.value })} /></div><label className="grid gap-1.5 text-sm font-medium">Instructions<Input maxLength={500} value={prescription.instructions} onChange={(event) => setPrescription({ ...prescription, instructions: event.target.value })} /></label><div className="flex gap-2"><Button type="submit" size="sm" disabled={busy}>{busy ? "Issuing…" : "Issue prescription"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setActivePanel(null)}>Close</Button></div></form>}
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No upcoming appointments are in your queue.</p>}
    </CardContent>
    </Card><Card>
    <CardHeader><CardTitle>Completed appointments</CardTitle><CardDescription>Your previous completed patient visits.</CardDescription></CardHeader>
    <CardContent>
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading visit history…</p> : completed.length ? <div className="space-y-4">{completed.map((item) => {
        const patient = typeof item.patient === "string" ? null : item.patient;
        const mode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
        return <article key={item._id} className="rounded-xl border p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{patient?.name || "Patient"}</h3><p className="mt-1 text-sm text-muted-foreground">{patient?.email || ""}{patient?.phone ? ` · ${patient.phone}` : ""}</p></div><div className="flex flex-wrap items-center gap-2">{mode && <Badge variant={mode === "Online" ? "secondary" : "outline"}>{mode === "Online" ? "Online" : "In-person"}</Badge>}<Badge variant="secondary">Completed</Badge></div></div>
          <p className="mt-3 text-sm">{item.date} · {item.startTime}–{item.endTime}</p>
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Completed visits will appear here.</p>}
    </CardContent>
    </Card></div>;
}
