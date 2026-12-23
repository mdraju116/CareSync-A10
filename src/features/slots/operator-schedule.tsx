"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CalendarDays, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Slot = { _id: string; date: string; startTime: string; endTime: string; consultationFee: number; mode: "In-Person" | "Online"; isBooked: boolean };
type SlotForm = Omit<Slot, "_id" | "isBooked" | "consultationFee">;
const blankForm = (): SlotForm => ({ date: "", startTime: "09:00", endTime: "09:30", mode: "In-Person" });

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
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
    setError(null);
    if (consultationFee === null) {
      setError("Add your consultation fee in Profile settings before saving availability.");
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
      await loadSlots();
    } else setError(result.message);
    setSaving(false);
  }

  async function deleteSlot(slot: Slot) {
    setError(null);
    const result = await requestAuth<Slot>(`slots/${slot._id}`, { method: "DELETE" });
    if (result.success) {
      setSlots((current) => current.filter((item) => item._id !== slot._id));
      setDeleteId(null);
      if (editingId === slot._id) { setEditingId(null); setForm(blankForm()); }
    } else { setError(result.message); setDeleteId(null); }
  }

  return <div className="space-y-6">
    <Card>
      <CardHeader><CardTitle>{editingId ? "Edit availability" : "Add availability"}</CardTitle><CardDescription>Choose a date, time range and visit mode.</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={saveSlot} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1.5 text-sm font-medium">Date<Input required type="date" min={todayString()} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">Start time<Input required type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">End time<Input required type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} /></label>
          <label className="grid gap-1.5 text-sm font-medium">Mode<select required value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value as SlotForm["mode"] })} className="h-10 rounded-lg border border-input bg-background px-3 text-sm"><option value="In-Person">In-Person</option><option value="Online">Online</option></select></label>
          <div className="flex items-end gap-2"><Button type="submit" disabled={saving} className="gap-2">{saving ? <LoaderCircle className="size-4 animate-spin" /> : editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}{saving ? "Saving…" : editingId ? "Save changes" : "Add slot"}</Button>{editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(blankForm()); }}>Cancel edit</Button>}</div>
        </form>
        {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Your availability</CardTitle><CardDescription>Booked slots can’t be changed or removed.</CardDescription></CardHeader>
      <CardContent>
        {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading your schedule…</p> : slots.length ? <div className="space-y-3">{slots.map((slot) => <article key={slot._id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="flex items-center gap-2 font-medium"><CalendarDays className="size-4 text-primary" />{slot.date}</p><p className="mt-1 text-sm text-muted-foreground">{slot.startTime}–{slot.endTime} · {slot.mode} · ৳{slot.consultationFee.toLocaleString()}</p></div>
          <div className="flex flex-wrap items-center gap-2"><Badge variant={slot.isBooked ? "success" : "outline"}>{slot.isBooked ? "Booked" : "Available"}</Badge>{!slot.isBooked && <><Button type="button" variant="outline" size="sm" onClick={() => editSlot(slot)}>Edit</Button>{deleteId === slot._id ? <><Button type="button" variant="destructive" size="sm" onClick={() => void deleteSlot(slot)}>Confirm delete</Button><Button type="button" variant="ghost" size="sm" onClick={() => setDeleteId(null)}>Keep slot</Button></> : <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteId(slot._id)} className="text-destructive hover:text-destructive"><Trash2 className="size-4" /><span className="sr-only">Delete slot on {slot.date} at {slot.startTime}</span></Button>}</>}</div>
        </article>)}</div> : <div className="rounded-xl border border-dashed p-6 text-center"><p className="font-medium">No availability yet</p><p className="mt-1 text-sm text-muted-foreground">Add a slot above to let patients book a visit.</p></div>}
        {!loading && error && <button type="button" onClick={() => void loadSlots()} className={cn(buttonVariants({ variant: "outline", className: "mt-4" }))}>Reload schedule</button>}
      </CardContent>
    </Card>
  </div>;
}
