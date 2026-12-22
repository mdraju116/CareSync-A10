"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, UserCog } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type ManagedUser = { _id: string; name: string; email: string; role: UserRole; phone?: string; isActive: boolean; createdAt: string };
type UsersResponse = { users: ManagedUser[]; pagination: { page: number; limit: number; total: number; totalPages: number } };

export function AdminUserManagement() {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<UsersResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    const result = await requestAuth<UsersResponse>(`users/admin?page=${requestedPage}&limit=25`, { method: "GET" });
    if (result.success) { setData(result.data); setError(null); }
    else setError(result.message);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(page); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, page]);

  async function update(user: ManagedUser, change: { role?: UserRole; isActive?: boolean }) {
    setBusyId(user._id); setError(null); setNotice(null);
    const result = await requestAuth<{ user: ManagedUser }>(`users/${user._id}/admin`, { method: "PATCH", body: JSON.stringify(change) });
    if (result.success) {
      setNotice(`${result.data.user.name}’s account was updated.`);
      setData((current) => current ? { ...current, users: current.users.map((item) => item._id === user._id ? result.data.user : item) } : current);
    } else setError(result.message);
    setBusyId(null);
  }

  return <Card><CardHeader><CardTitle>User accounts</CardTitle><CardDescription>Manage account roles and access. Your own admin account is protected from these controls.</CardDescription></CardHeader><CardContent>
    {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}{notice && <p role="status" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">{notice}</p>}
    {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading user accounts…</p> : data?.users.length ? <div className="space-y-3">{data.users.map((account) => { const self = account._id === currentUser?.id; const busy = busyId === account._id; return <article key={account._id} className="flex flex-col gap-4 rounded-xl border p-4 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0"><p className="font-medium">{account.name}{self && <span className="ml-2 text-xs text-muted-foreground">You</span>}</p><p className="mt-1 text-sm text-muted-foreground">{account.email}{account.phone ? ` · ${account.phone}` : ""}</p><p className="mt-1 text-xs text-muted-foreground">Joined {new Date(account.createdAt).toLocaleDateString()}</p></div><div className="flex flex-wrap items-center gap-2"><Badge variant={account.isActive ? "success" : "outline"}>{account.isActive ? "Active" : "Suspended"}</Badge><label className="sr-only" htmlFor={`role-${account._id}`}>Role for {account.name}</label><select id={`role-${account._id}`} aria-label={`Role for ${account.name}`} disabled={self || busy} value={account.role} onChange={(event) => void update(account, { role: event.target.value as UserRole })} className="h-9 rounded-lg border border-input bg-background px-3 text-sm"><option value="User">Patient</option><option value="Operator">Doctor</option><option value="Admin">Admin</option></select><Button type="button" size="sm" variant={account.isActive ? "destructive" : "outline"} disabled={self || busy} onClick={() => void update(account, { isActive: !account.isActive })}>{busy ? <LoaderCircle className="size-4 animate-spin" /> : <UserCog className="size-4" />}{account.isActive ? "Suspend" : "Reactivate"}</Button></div></article>; })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No user accounts were found.</p>}
    {data && data.pagination.totalPages > 1 && <nav aria-label="User account pages" className="mt-4 flex items-center justify-center gap-3"><Button type="button" variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages}</span><Button type="button" variant="outline" size="sm" disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button></nav>}
    {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load(page)}><RefreshCw className="size-4" />Refresh accounts</Button>}
  </CardContent></Card>;
}
