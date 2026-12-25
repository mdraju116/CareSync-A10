"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CalendarDays, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type Slot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "In-Person" | "Online"; isBooked: boolean; appointmentStatus?: "Pending" | "Confirmed" | "In-Progress" | "Completed" };
type SlotForm = Omit<Slot, "_id" | "isBooked" | "consultationFee">;
const blankForm = (): SlotForm => ({ date: "", startTime: "09:00", endTime: "09:30", mode: "Online" });

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function sortSlotsNewestFirst(slots: Slot[]): Slot[] {
  return [...slots].sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
}

export function OperatorSchedule() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [consultationFee, setConsultationFee] = useState<number | null>(null);
  const [form, setForm] = useState<SlotForm>(blankForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const availableSlots = sortSlotsNewestFirst(slots.filter((slot) => !slot.isBooked));
  const bookedSlots = sortSlotsNewestFirst(slots.filter((slot) => slot.isBooked));

  const loadSlots = useCallback(async () => {
    const [result, doctor] = await Promise.all([
      requestAuth<Slot[]>("slots/me", { method: "GET" }),
      requestAuth<{ consultationFee: number }>("doctors/me", { method: "GET" }),
    ]);
    if (result.success) setSlots(result.data);
    if (doctor.success) setConsultationFee(doctor.data.consultationFee);
    setError(!result.success ? result.message : !doctor.success ? doctor.message : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadSlots(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadSlots]);

  function editSlot(slot: Slot) {
    setEditingId(slot._id);
    setForm({ date: slot.date, startTime: slot.startTime, endTime: slot.endTime, mode: slot.mode });
    setError(null);
  }

  async function saveSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    if (consultationFee === null) {
      showToast("Add your consultation fee in Profile settings before saving availability.", "error");
      setSaving(false);
      return;
    }
    const payload = { ...form, consultationFee };
    const result = await requestAuth<Slot>(editingId ? `slots/${editingId}` : "slots", {
      method: editingId ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    });
    if (result.success) {
      setForm(blankForm());
      setEditingId(null);
      showToast(editingId ? "Availability updated." : "Availability added.");
      await loadSlots();
    } else showToast(result.message, "error");
    setSaving(false);
  }

  async function deleteSlot(slot: Slot) {
    const result = await requestAuth<Slot>(`slots/${slot._id}`, { method: "DELETE" });
    if (result.success) {
      setSlots((current) => current.filter((item) => item._id !== slot._id));
      setDeleteId(null);
      if (editingId === slot._id) { setEditingId(null); setForm(blankForm()); }
      showToast("Availability removed.");
    } else { showToast(result.message, "error"); setDeleteId(null); }
  }

  return <div className="space-y-6">
    <Card>
      <CardHeader><CardTitle>{editingId ? "Edit availability" : "Add availability"}</CardTitle><CardDescription>Choose a date, time range and visit mode.</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={saveSlot} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1.5 text-sm font-medium">Date<Input required type="date" min={todayString()} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">Start time<Input required type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">End time<Input required type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">Mode<select required value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value as SlotForm["mode"] })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="Online">Online</option><option value="In-Person">In-Person</option></select></label>
          <div className="flex items-end gap-2"><Button type="submit" disabled={saving} className="gap-2">{saving ? <LoaderCircle className="size-4 animate-spin" /> : editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}{saving ? "Saving…" : editingId ? "Save changes" : "Add slot"}</Button>{editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(blankForm()); }}>Cancel edit</Button>}</div>
        </form>
        {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
    <div className="space-y-12">
    <Card>
      <CardContent>
        {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading your schedule…</p> : <section aria-labelledby="available-slots-heading" className="space-y-3">
          <h3 id="available-slots-heading" className="border-b pb-2 text-lg font-semibold">Available slots</h3>
          {availableSlots.length ? availableSlots.map((slot) => <article key={slot._id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="flex items-center gap-2 font-medium"><CalendarDays className="size-4 text-primary" />{slot.date}</p><p className="mt-1 text-sm text-muted-foreground">{slot.startTime}–{slot.endTime}</p></div>
            <div className="flex flex-wrap items-center gap-2"><Badge variant="outline">Available</Badge><Badge className="w-20 justify-center" variant={slot.mode === "Online" ? "secondary" : "outline"}>{slot.mode}</Badge><Button type="button" variant="outline" size="sm" onClick={() => editSlot(slot)}>Edit</Button>{deleteId === slot._id ? <><Button type="button" variant="destructive" size="sm" onClick={() => void deleteSlot(slot)}>Confirm delete</Button><Button type="button" variant="ghost" size="sm" onClick={() => setDeleteId(null)}>Keep slot</Button></> : <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteId(slot._id)} className="text-destructive hover:text-destructive"><Trash2 className="size-4" /><span className="sr-only">Delete slot on {slot.date} at {slot.startTime}</span></Button>}</div>
          </article>) : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No available slots.</p>}
          {!loading && error && <button type="button" onClick={() => void loadSlots()} className={cn(buttonVariants({ variant: "outline", className: "mt-4" }))}>Reload schedule</button>}
        </section>}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Booked slots</CardTitle><CardDescription className="text-emerald-700 dark:text-emerald-400">Booked slots can only be rescheduled to an available slot from my patients page.</CardDescription></CardHeader>
      <CardContent>
        {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading booked slots…</p> : bookedSlots.length ? <div className="space-y-3">{bookedSlots.map((slot) => <article key={slot._id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="flex items-center gap-2 font-medium"><CalendarDays className="size-4 text-primary" />{slot.date}</p><p className="mt-1 text-sm text-muted-foreground">{slot.startTime}–{slot.endTime}</p></div>
          <div className="flex flex-wrap items-center gap-2"><Badge variant="success">Booked</Badge><Badge className="w-20 justify-center" variant={slot.mode === "Online" ? "secondary" : "outline"}>{slot.mode}</Badge>{slot.appointmentStatus && <Badge variant={slot.appointmentStatus === "Completed" ? "secondary" : "outline"}>{slot.appointmentStatus === "Completed" ? "Completed" : "Upcoming"}</Badge>}</div>
        </article>)}</div> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No booked slots.</p>}
      </CardContent>
    </Card>
    </div>
  </div>;
}
