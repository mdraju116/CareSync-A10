"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, CircleCheck, Download, FileText, LoaderCircle, Paperclip, Plus, Search, Stethoscope, Trash2, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";
import { openPrescriptionPrintWindow, printPrescriptionDocument, type PrescriptionDocumentRecord } from "@/lib/prescription-document";
import { showToast } from "@/lib/toast";

type Patient = { _id: string; name?: string; email?: string; phone?: string };
type ConsultationAttachment = { fileName: string; url: string; contentType: string; sizeBytes: number };
type QueueItem = { _id: string; patient: Patient | string; slot?: { mode: "Online" | "In-Person" } | string | null; date: string; startTime: string; endTime: string; status: "Pending" | "Confirmed" | "In-Progress" | "Completed"; attendance: "NotMarked" | "Attended" | "NoShow"; rescheduledAt?: string; consultationNotes?: string; attachments?: ConsultationAttachment[]; videoConsultation?: { roomName?: string; startedAt?: string; endedAt?: string } };
type QueueFilter = "all" | "upcoming" | "completed";
type RescheduleSlot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "Online" | "In-Person"; isBooked: boolean };
type SavedPrescription = PrescriptionDocumentRecord;
type MedicationForm = { name: string; dosage: string; dosageUnit: string; customDosageUnit: string; frequency: string; time: string; duration: string; instructions: string };
type PrescriptionForm = { diagnosis: string; medications: MedicationForm[] };
const rescheduledAppointmentsStorageKey = "caresync-rescheduled-appointments";
const maxConsultationAttachmentBytes = 4 * 1024 * 1024;

type ConsultationContentType = "application/pdf" | "image/jpeg" | "image/png";

function consultationContentType(file: File): ConsultationContentType | null {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "application/pdf";
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  return null;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Could not read ${file.name}.`));
        return;
      }
      resolve(reader.result.slice(reader.result.indexOf(",") + 1));
    };
    reader.readAsDataURL(file);
  });
}

function attachmentHref(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "https://care-sync-a10-backend.vercel.app/api").replace(/\/$/, "");
  return `${baseUrl}/${url.replace(/^\/+/, "")}`;
}

function sortAppointmentsNewestFirst(appointments: QueueItem[]): QueueItem[] {
  return [...appointments].sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
}

function createMedicationForm(): MedicationForm {
  return { name: "", dosage: "", dosageUnit: "tablet", customDosageUnit: "", frequency: "", time: "", duration: "", instructions: "" };
}

function formatDosage(amount: string, unit: string, customUnit: string): string {
  const resolvedUnit = unit === "other" ? customUnit.trim() : unit;
  const pluralUnits: Record<string, string> = { tablet: "tablets", capsule: "capsules", drop: "drops", spray: "sprays", puff: "puffs", sachet: "sachets", patch: "patches", unit: "units" };
  const displayUnit = Number(amount) === 1 ? resolvedUnit : (pluralUnits[resolvedUnit] || resolvedUnit);
  return `${amount} ${displayUnit}`;
}

export function OperatorQueue() {
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [prescription, setPrescription] = useState<PrescriptionForm>(() => ({ diagnosis: "", medications: [createMedicationForm()] }));
  const [rescheduleSlots, setRescheduleSlots] = useState<RescheduleSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [rescheduledIds, setRescheduledIds] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [patientSearch, setPatientSearch] = useState("");
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("all");
  const searchTerm = patientSearch.trim().toLocaleLowerCase();
  const matchesPatient = (item: QueueItem) => (typeof item.patient === "string" ? "" : item.patient.name || "").toLocaleLowerCase().includes(searchTerm);
  const upcoming = queue.filter((item) => item.status !== "Completed" && matchesPatient(item));
  const completed = queue.filter((item) => item.status === "Completed" && matchesPatient(item));

  const loadQueue = useCallback(async () => {
    const result = await requestAuth<QueueItem[]>("appointments/operator/queue", { method: "GET" });
    if (result.success) { setQueue(sortAppointmentsNewestFirst(result.data.filter((item) => item.status !== "Pending"))); setError(null); }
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

  async function mutate(item: QueueItem, path: string, body: unknown, successMessage: string, refresh = true) {
    setBusyId(item._id);
    const result = await requestAuth<unknown>(`appointments/${item._id}/${path}`, { method: "PATCH", body: JSON.stringify(body) });
    if (result.success) { showToast(successMessage); if (refresh) await loadQueue(); }
    else showToast(result.message, "error");
    setBusyId(null);
  }

  function openVideoConsultation(item: QueueItem) {
    const startQuery = item.status === "Confirmed" || !item.videoConsultation?.startedAt ? "?start=1" : "";
    router.push(`/dashboard/video-consultation/${item._id}${startQuery}`);
  }

  async function markAttendedAndComplete(item: QueueItem) {
    setBusyId(item._id);
    const attendanceResult = await requestAuth<unknown>(`appointments/${item._id}/attendance`, {
      method: "PATCH",
      body: JSON.stringify({ attendance: "Attended" }),
    });
    if (!attendanceResult.success) {
      showToast(attendanceResult.message, "error");
      setBusyId(null);
      return;
    }

    const startResult = await requestAuth<unknown>(`appointments/${item._id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ status: "In-Progress" }),
    });
    if (!startResult.success) {
      showToast(startResult.message, "error");
      await loadQueue();
      setBusyId(null);
      return;
    }

    const completeResult = await requestAuth<unknown>(`appointments/${item._id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ status: "Completed" }),
    });
    if (!completeResult.success) {
      showToast(completeResult.message, "error");
      await loadQueue();
      setBusyId(null);
      return;
    }

    showToast("Attendance marked and appointment completed.");
    await loadQueue();
    setBusyId(null);
  }

  function openPanel(item: QueueItem, panel: "consultation" | "prescription") {
    setActivePanel(`${item._id}:${panel}`);
    setNotes(item.consultationNotes || "");
    if (panel === "prescription") setPrescription({ diagnosis: "", medications: [createMedicationForm()] });
    setSelectedFiles([]);
    setError(null);
  }

  async function openReschedule(item: QueueItem) {
    setBusyId(item._id);
    const result = await requestAuth<RescheduleSlot[]>("slots/me", { method: "GET" });
    if (!result.success) {
      showToast(result.message, "error");
    } else {
      const currentMode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
      if (!currentMode) {
        showToast("The appointment visit mode could not be determined. Refresh the queue and try again.", "error");
      }
      const availableSlots = currentMode ? result.data.filter((slot) => !slot.isBooked && slot.mode === currentMode) : [];
      if (!availableSlots.length) {
        if (currentMode) showToast(`No ${currentMode} slot available. Please add a ${currentMode} slot first.`, "error");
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
    setBusyId(item._id);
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
      showToast("Appointment rescheduled. The existing appointment and payment remain in place.");
      setActivePanel(null);
      await loadQueue();
    } else {
      showToast(result.message, "error");
    }
    setBusyId(null);
  }

  async function saveConsultation(event: FormEvent<HTMLFormElement>, item: QueueItem) {
    event.preventDefault();
    setBusyId(item._id);
    const result = await requestAuth<unknown>(`appointments/${item._id}/consultation`, {
      method: "PATCH",
      body: JSON.stringify({ consultationNotes: notes }),
    });
    if (!result.success) {
      showToast(result.message, "error");
      setBusyId(null);
      return;
    }

    let uploadedCount = 0;
    for (const file of selectedFiles) {
      const contentType = consultationContentType(file);
      if (!contentType) {
        const message = `Consultation notes were saved, but ${file.name} has an unsupported file type.`;
        await loadQueue();
        showToast(message, "error");
        setBusyId(null);
        return;
      }
      try {
        const dataBase64 = await fileToBase64(file);
        const uploadResult = await requestAuth<ConsultationAttachment>(
          `appointments/${item._id}/consultation/attachments`,
          { method: "POST", body: JSON.stringify({ fileName: file.name, contentType, dataBase64 }) },
          true,
          30_000,
        );
        if (!uploadResult.success) {
          const message = `Consultation notes were saved, but ${file.name} could not be uploaded. ${uploadResult.message}`;
          await loadQueue();
          showToast(message, "error");
          setBusyId(null);
          return;
        }
        uploadedCount += 1;
        setSelectedFiles((files) => files.filter((selected) => selected !== file));
      } catch {
        const message = `Consultation notes were saved, but ${file.name} could not be read for upload.`;
        await loadQueue();
        showToast(message, "error");
        setBusyId(null);
        return;
      }
    }

    showToast(uploadedCount ? "Consultation notes and attachments saved." : "Consultation notes saved.");
    setSelectedFiles([]);
    setActivePanel(null);
    await loadQueue();
    setBusyId(null);
  }

  async function removeConsultationAttachment(item: QueueItem, attachment: ConsultationAttachment) {
    setBusyId(item._id);
    const attachmentId = attachment.url.split("/").pop();
    if (!attachmentId) {
      showToast("This attachment could not be identified. Refresh the queue and try again.", "error");
      setBusyId(null);
      return;
    }
    const result = await requestAuth<unknown>(`appointments/${item._id}/consultation/attachments/${attachmentId}`, { method: "DELETE" });
    if (result.success) {
      showToast(`${attachment.fileName} removed.`);
      await loadQueue();
    } else {
      showToast(result.message, "error");
    }
    setBusyId(null);
  }

  async function issuePrescription(event: FormEvent<HTMLFormElement>, item: QueueItem) {
    event.preventDefault(); setBusyId(item._id);
    const result = await requestAuth<{ prescriptionCount: number }>(`appointments/${item._id}/prescription`, { method: "POST", body: JSON.stringify({ diagnosis: prescription.diagnosis, medications: prescription.medications.map(({ name, dosage, dosageUnit, customDosageUnit, frequency, time, duration, instructions }) => ({ name, dosage: formatDosage(dosage, dosageUnit, customDosageUnit), frequency: time ? `${frequency}, ${time}` : frequency, duration: `${duration} days`, ...(instructions ? { instructions } : {}) })) }) });
    if (result.success) {
      showToast(result.data.prescriptionCount < 2
        ? "Prescription added. You can add one more for this patient if needed."
        : "Prescription added. This appointment now has the maximum of 2 prescriptions.");
      setPrescription({ diagnosis: "", medications: [createMedicationForm()] });
      setActivePanel(null);
    } else {
      showToast(result.message, "error");
    }
    setBusyId(null);
  }

  async function downloadAppointmentPrescription(item: QueueItem, patientName: string) {
    setBusyId(item._id);
    const printWindow = openPrescriptionPrintWindow();
    if (!printWindow) {
      showToast("Allow pop-ups to print or save the prescription.", "error");
      setBusyId(null);
      return;
    }
    const result = await requestAuth<SavedPrescription[] | SavedPrescription>(`appointments/${item._id}/prescription`, { method: "GET" });
    if (!result.success) {
      printWindow.close();
      showToast(result.message, "error");
    } else {
      const prescriptions = Array.isArray(result.data) ? result.data : [result.data];
      printPrescriptionDocument(printWindow, {
        appointmentId: item._id,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        patientName,
        prescriptions,
      });
      showToast("Print dialog opened. Choose Save as PDF to download the prescription.");
    }
    setBusyId(null);
  }

  return <div className="space-y-6">
    <Card><CardContent className="grid gap-4 pt-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
      <label className="grid gap-1.5 text-sm font-medium">Search by patient<div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" onChange={(event) => setPatientSearch(event.target.value)} placeholder="Enter patient name" type="search" value={patientSearch} /></div></label>
      <label className="grid gap-1.5 text-sm font-medium">Appointment status<select aria-label="Filter appointments by status" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" onChange={(event) => setQueueFilter(event.target.value as QueueFilter)} value={queueFilter}><option value="all">All appointments</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></select></label>
    </CardContent></Card>
    {(queueFilter === "all" || queueFilter === "upcoming") && <Card>
    <CardHeader className="flex-row items-start justify-between gap-4"><div className="flex flex-col gap-1.5"><CardTitle className="inline-flex w-fit items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-primary"><CalendarClock aria-hidden="true" className="size-4" />Upcoming appointments</CardTitle><CardDescription>Manage scheduled visits, attendance and consultation records.</CardDescription></div><Badge aria-label={`${upcoming.length} upcoming appointments`} className="min-w-8 justify-center tabular-nums" variant="outline">{upcoming.length}</Badge></CardHeader>
    <CardContent>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading patient queue…</p> : upcoming.length ? <div className="space-y-3">{upcoming.map((item) => {
        const patient = typeof item.patient === "string" ? null : item.patient;
        const mode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
        const isOnline = mode === "Online";
        const isInPerson = mode === "In-Person";
        const busy = busyId === item._id;
        const panel = activePanel?.startsWith(`${item._id}:`) ? activePanel.split(":")[1] : null;
        return <article key={item._id} className="rounded-xl border p-3 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{patient?.name || "Patient"}</h3><p className="mt-1 text-sm text-muted-foreground">{patient?.email || ""}{patient?.phone ? ` · ${patient.phone}` : ""}</p></div><div className="flex flex-wrap items-center gap-2">{mode && <Badge variant={isOnline ? "secondary" : "outline"}>{isOnline ? "Online" : "In-person"}</Badge>}<Badge variant={item.status === "In-Progress" ? "default" : item.status === "Confirmed" ? "success" : "warning"}>{item.status}</Badge></div></div>
          <p className="mt-3 text-sm">{item.date} · {item.startTime}–{item.endTime}{(item.rescheduledAt || rescheduledIds.has(item._id)) && <span className="ml-2 font-semibold text-red-600 dark:text-red-400">Rescheduled</span>}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {isInPerson && item.status === "Confirmed" && <Button size="sm" variant={item.attendance === "Attended" ? "secondary" : "default"} disabled={busy} onClick={() => void markAttendedAndComplete(item)}>Mark as Attended</Button>}
            {isOnline && (item.status === "Confirmed" || item.status === "In-Progress") && !item.videoConsultation?.endedAt && <Button size="sm" variant={item.status === "In-Progress" ? "outline" : "default"} disabled={busy} onClick={() => openVideoConsultation(item)}><Video aria-hidden="true" className="size-4" />{item.status === "Confirmed" ? "Start Consultation" : "Rejoin Consultation"}</Button>}
            {isOnline && item.videoConsultation?.endedAt && <Badge variant="secondary">Consultation ended</Badge>}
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
            <h4 className="font-medium">Consultation record</h4>
            <label className="grid gap-1.5 text-sm font-medium">Notes<textarea value={notes} maxLength={10000} onChange={(event) => setNotes(event.target.value)} className="min-h-28 rounded-lg border border-input bg-background p-3 text-sm" /></label>
            <label className="grid gap-1.5 text-sm font-medium">Upload attachments<Input aria-label="Upload consultation attachments" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple onChange={(event) => {
              const files = Array.from(event.currentTarget.files || []);
              if (files.some((file) => !consultationContentType(file))) {
                showToast("Choose PDF, JPG, JPEG, or PNG files.", "error");
                event.currentTarget.value = "";
                return;
              }
              if (files.some((file) => file.size > maxConsultationAttachmentBytes)) {
                showToast("Each attachment must be 4 MB or smaller.", "error");
                event.currentTarget.value = "";
                return;
              }
              if (files.length + (item.attachments?.length || 0) > 10) {
                showToast("An appointment can have up to 10 consultation attachments.", "error");
                event.currentTarget.value = "";
                return;
              }
              setSelectedFiles(files);
            }} /></label>
            <p className="text-xs text-muted-foreground">PDF, JPG, JPEG, or PNG. Up to 4 MB per file. Attachments are available only to you in the doctor workspace.</p>
            {selectedFiles.length > 0 && <ul aria-label="Selected consultation attachments" className="space-y-1 text-sm">{selectedFiles.map((file) => <li className="flex items-center gap-2 text-muted-foreground" key={file.name + file.lastModified}><Paperclip aria-hidden="true" className="size-3.5" />{file.name}<span className="text-xs">({(file.size / (1024 * 1024)).toFixed(2)} MB)</span></li>)}</ul>}
            {(item.attachments?.length || 0) > 0 && <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">Saved doctor-only attachments</p><ul className="space-y-1">{item.attachments?.map((savedAttachment) => <li className="flex flex-wrap items-center gap-3" key={savedAttachment.url}><a className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline" href={attachmentHref(savedAttachment.url)} rel="noreferrer" target="_blank"><Paperclip aria-hidden="true" className="size-3.5" />{savedAttachment.fileName}</a><Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-destructive hover:text-destructive" disabled={busy} onClick={() => void removeConsultationAttachment(item, savedAttachment)}>Remove</Button></li>)}</ul></div>}
            <div className="flex gap-2"><Button type="submit" size="sm" disabled={busy}>{busy ? "Saving…" : "Save consultation"}</Button><Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setActivePanel(null)}>Close</Button></div>
          </form>}
          {panel === "prescription" && <form onSubmit={(event) => void issuePrescription(event, item)} className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4">
            <h4 className="font-medium">Issue prescription</h4>
            <label className="grid gap-1.5 text-sm font-medium">Diagnosis<Input required maxLength={2000} placeholder="Acute Gastritis" value={prescription.diagnosis} onChange={(event) => setPrescription({ ...prescription, diagnosis: event.target.value })} /></label>
            <div className="space-y-3">
              {prescription.medications.map((medication, index) => <fieldset key={index} className="space-y-3 rounded-lg border border-border/70 p-3">
                <legend className="sr-only">Medicine {index + 1}</legend>
                <div className="flex items-center justify-between gap-3"><p aria-hidden="true" className="text-sm font-medium">Medicine {index + 1}</p>{prescription.medications.length > 1 && <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-destructive hover:text-destructive" aria-label={`Remove medicine ${index + 1}`} onClick={() => setPrescription((current) => ({ ...current, medications: current.medications.filter((_, medicationIndex) => medicationIndex !== index) }))}><Trash2 aria-hidden="true" className="size-4" />Remove</Button>}</div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-medium">Medication<Input required maxLength={150} placeholder="Omeprazole" value={medication.name} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, name: event.target.value } : entry) }))} /></label>
                  <label className="grid gap-1.5 text-sm font-medium">Dosage<div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><Input required type="number" min="0.01" step="any" placeholder="10" value={medication.dosage} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, dosage: event.target.value } : entry) }))} /><select aria-label={`Dosage unit for medicine ${index + 1}`} value={medication.dosageUnit} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, dosageUnit: event.target.value } : entry) }))} className="h-10 rounded-lg border border-input bg-background px-2 text-sm"><option value="tablet">tablets</option><option value="capsule">capsules</option><option value="mL">mL</option><option value="mg">mg</option><option value="mcg">mcg</option><option value="g">g</option><option value="drop">drops</option><option value="spray">sprays</option><option value="puff">puffs</option><option value="sachet">sachets</option><option value="patch">patches</option><option value="unit">units</option><option value="other">Other</option></select></div>{medication.dosageUnit === "other" && <Input required aria-label={`Custom dosage unit for medicine ${index + 1}`} maxLength={30} placeholder="Enter unit" value={medication.customDosageUnit} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, customDosageUnit: event.target.value } : entry) }))} />}</label>
                  <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="grid min-w-0 gap-1.5 text-sm font-medium">Frequency<select required value={medication.frequency} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, frequency: event.target.value } : entry) }))} className="h-10 min-w-0 rounded-lg border border-input bg-background px-2 text-sm"><option value="" disabled>Select</option><option value="Once daily">Once daily</option><option value="Twice daily">Twice daily</option><option value="Three times daily">Three times daily</option><option value="Four times daily">Four times daily</option><option value="Every 6 hours">Every 6 hours</option><option value="Every 8 hours">Every 8 hours</option><option value="As needed">As needed</option></select></label>
                      <label className="grid min-w-0 gap-1.5 text-sm font-medium">Time<select required value={medication.time} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, time: event.target.value } : entry) }))} className="h-10 min-w-0 rounded-lg border border-input bg-background px-2 text-sm"><option value="" disabled>Select</option><option value="Before meals">Before meals</option><option value="After meals">After meals</option><option value="With meals">With meals</option><option value="Morning">Morning</option><option value="Afternoon">Afternoon</option><option value="Evening">Evening</option><option value="At bedtime">At bedtime</option><option value="Any time">Any time</option></select></label>
                    </div>
                    <label className="grid gap-1.5 text-sm font-medium">Duration (days)<Input required type="number" min="1" step="1" placeholder="5" value={medication.duration} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, duration: event.target.value } : entry) }))} /></label>
                  </div>
                </div>
                <label className="grid gap-1.5 text-sm font-medium">Instructions<Input maxLength={500} placeholder="Avoid spicy, oily, and acidic foods" value={medication.instructions} onChange={(event) => setPrescription((current) => ({ ...current, medications: current.medications.map((entry, medicationIndex) => medicationIndex === index ? { ...entry, instructions: event.target.value } : entry) }))} /></label>
              </fieldset>)}
            </div>
            <Button type="button" size="sm" variant="outline" disabled={prescription.medications.length >= 30} onClick={() => setPrescription((current) => ({ ...current, medications: [...current.medications, createMedicationForm()] }))}><Plus aria-hidden="true" className="size-4" />Add medicine</Button>
            <div className="flex gap-2"><Button type="submit" size="sm" disabled={busy}>{busy ? "Issuing…" : "Issue prescription"}</Button><Button type="button" size="sm" variant="ghost" onClick={() => setActivePanel(null)}>Close</Button></div>
          </form>}
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{patientSearch.trim() ? "No upcoming appointments match this patient search." : "No upcoming appointments are in your queue."}</p>}
    </CardContent>
    </Card>}
    {(queueFilter === "all" || queueFilter === "completed") && <Card>
    <CardHeader className="flex-row items-start justify-between gap-4"><div className="flex flex-col gap-1.5"><CardTitle className="inline-flex w-fit items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-emerald-600 dark:text-emerald-400"><CircleCheck aria-hidden="true" className="size-4" />Completed appointments</CardTitle><CardDescription>Your previous completed patient visits.</CardDescription></div><Badge aria-label={`${completed.length} completed appointments`} className="min-w-8 justify-center tabular-nums" variant="outline">{completed.length}</Badge></CardHeader>
    <CardContent>
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading visit history…</p> : completed.length ? <div className="space-y-3">{completed.map((item) => {
        const patient = typeof item.patient === "string" ? null : item.patient;
        const mode = item.slot && typeof item.slot !== "string" ? item.slot.mode : null;
        const busy = busyId === item._id;
        return <article key={item._id} className="rounded-xl border p-3 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{patient?.name || "Patient"}</h3><p className="mt-1 text-sm text-muted-foreground">{patient?.email || ""}{patient?.phone ? ` · ${patient.phone}` : ""}</p></div><div className="flex flex-wrap items-center gap-2">{mode === "Online" && <Button type="button" size="sm" variant="outline" disabled={busy} aria-label={busy ? "Preparing prescription download" : "Download prescription"} onClick={() => void downloadAppointmentPrescription(item, patient?.name || "Patient")}>{busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Download aria-hidden="true" className="size-4" />}Prescription</Button>}{mode && <Badge variant={mode === "Online" ? "secondary" : "outline"}>{mode === "Online" ? "Online" : "In-person"}</Badge>}<Badge variant="secondary">Completed</Badge></div></div>
          <p className="mt-3 text-sm">{item.date} · {item.startTime}–{item.endTime}</p>
          {(item.consultationNotes?.trim() || item.attachments?.length) ? <section aria-label="Consultation record" className="mt-4 space-y-3 rounded-xl bg-muted/50 p-4">
            <h4 className="text-sm font-medium">Consultation record</h4>
            {item.consultationNotes?.trim() && <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">Notes</p><p className="whitespace-pre-wrap text-sm">{item.consultationNotes}</p></div>}
            {(item.attachments?.length || 0) > 0 && <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">Attachments</p><ul className="space-y-1">{item.attachments?.map((attachment) => <li key={attachment.url}><a className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline" href={attachmentHref(attachment.url)} rel="noreferrer" target="_blank"><Paperclip aria-hidden="true" className="size-3.5" />{attachment.fileName}</a></li>)}</ul></div>}
          </section> : <p className="mt-4 text-sm text-muted-foreground">No consultation notes or attachments saved.</p>}
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{patientSearch.trim() ? "No completed appointments match this patient search." : "Completed visits will appear here."}</p>}
    </CardContent>
    </Card>}
  </div>;
}
