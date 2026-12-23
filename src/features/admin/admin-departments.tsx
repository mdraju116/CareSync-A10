"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";
import type { DepartmentSummary } from "@/types/directory";

export function AdminDepartments() {
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [removingDepartment, setRemovingDepartment] = useState<DepartmentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await requestAuth<DepartmentSummary[]>("departments", { method: "GET" });
    if (result.success) {
      setDepartments(result.data);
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

  async function createDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const result = await requestAuth<DepartmentSummary>("departments", {
      method: "POST",
      body: JSON.stringify({ name: name.trim(), ...(description.trim() ? { description: description.trim() } : {}) }),
    });
    if (result.success) {
      setName("");
      setDescription("");
      setNotice(`${result.data.name} was added.`);
      await load();
    } else {
      setError(result.message);
    }
    setPending(false);
  }

  function startEditing(department: DepartmentSummary) {
    setEditingId(department._id);
    setEditName(department.name);
    setEditDescription(department.description ?? "");
    setError(null);
    setNotice(null);
  }

  async function saveDepartment(event: FormEvent<HTMLFormElement>, department: DepartmentSummary) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const result = await requestAuth<DepartmentSummary>(`departments/${encodeURIComponent(department._id)}`, {
      method: "PATCH",
      body: JSON.stringify({ name: editName.trim(), description: editDescription.trim() }),
    });
    if (result.success) {
      setEditingId(null);
      setNotice(`${result.data.name} was updated.`);
      await load();
    } else setError(result.message);
    setPending(false);
  }

  async function removeDepartment() {
    if (!removingDepartment) return;
    setPending(true);
    setError(null);
    setNotice(null);
    const result = await requestAuth<DepartmentSummary>(`departments/${encodeURIComponent(removingDepartment._id)}`, { method: "DELETE" });
    if (result.success) {
      setNotice(`${removingDepartment.name} was removed from available departments.`);
      setRemovingDepartment(null);
      await load();
    } else setError(result.message);
    setPending(false);
  }

  return <Card>
    <CardHeader>
      <CardTitle>Departments</CardTitle>
      <CardDescription>Add departments that doctors can select when registering. Only active departments are offered.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-5">
      {error && <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-800 dark:text-emerald-200" role="status">{notice}</p>}
      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(event) => void createDepartment(event)}>
        <label className="grid gap-1.5 text-sm font-medium">Department name<Input maxLength={100} minLength={2} onChange={(event) => setName(event.target.value)} placeholder="e.g. Cardiology" required value={name} /></label>
        <label className="grid gap-1.5 text-sm font-medium">Description (optional)<Input maxLength={1000} onChange={(event) => setDescription(event.target.value)} placeholder="Short department description" value={description} /></label>
        <Button disabled={pending} type="submit">{pending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />} Add department</Button>
      </form>
      <div className="space-y-2" aria-live="polite">
        <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold">Available departments</h3><Button disabled={loading} onClick={() => { setLoading(true); void load(); }} size="sm" type="button" variant="ghost"><RefreshCw className="size-4" />Refresh</Button></div>
        {loading ? <p className="text-sm text-muted-foreground">Loading departments…</p> : departments.length ? <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{departments.map((department) => <li className="rounded-lg border p-3 text-sm" key={department._id}>
          {editingId === department._id ? <form className="space-y-2" onSubmit={(event) => void saveDepartment(event, department)}>
            <label className="grid gap-1 text-xs font-medium">Name<Input autoFocus maxLength={100} minLength={2} onChange={(event) => setEditName(event.target.value)} required value={editName} /></label>
            <label className="grid gap-1 text-xs font-medium">Description<Input maxLength={1000} onChange={(event) => setEditDescription(event.target.value)} value={editDescription} /></label>
            <div className="flex gap-2"><Button disabled={pending} size="sm" type="submit"><Save className="size-3.5" />Save</Button><Button disabled={pending} onClick={() => setEditingId(null)} size="sm" type="button" variant="outline"><X className="size-3.5" />Cancel</Button></div>
          </form> : <>
            <div className="flex items-start justify-between gap-2"><span className="font-medium">{department.name}</span><div className="flex shrink-0 gap-1"><Button aria-label={`Edit ${department.name}`} disabled={pending} onClick={() => startEditing(department)} size="icon-sm" type="button" variant="ghost"><Pencil className="size-3.5" /></Button><Button aria-label={`Remove ${department.name}`} disabled={pending} onClick={() => setRemovingDepartment(department)} size="icon-sm" type="button" variant="ghost"><Trash2 className="size-3.5 text-destructive" /></Button></div></div>
            {department.description && <p className="mt-1 text-xs text-muted-foreground">{department.description}</p>}
          </>}
        </li>)}</ul> : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No active departments yet. Add one to enable doctor registration.</p>}
      </div>
    </CardContent>
    <Dialog onOpenChange={(open) => { if (!open && !pending) setRemovingDepartment(null); }} open={Boolean(removingDepartment)}>
      <DialogContent>
        <DialogTitle>Remove department?</DialogTitle>
        <DialogDescription>{removingDepartment?.name} will no longer be available for doctor registration. Existing doctor profiles will keep their department.</DialogDescription>
        <div className="mt-5 flex justify-end gap-2"><Button disabled={pending} onClick={() => setRemovingDepartment(null)} type="button" variant="outline">Cancel</Button><Button disabled={pending} onClick={() => void removeDepartment()} type="button" variant="destructive">{pending && <LoaderCircle className="size-4 animate-spin" />}Remove department</Button></div>
      </DialogContent>
    </Dialog>
  </Card>;
}
