"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, Search, UserCog } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requestAuth } from "@/lib/auth-client";

type ManagedUser = { _id: string; name: string; email: string; role: UserRole; phone?: string; isActive: boolean; createdAt: string };
type UsersResponse = { users: ManagedUser[]; pagination: { page: number; limit: number; total: number; totalPages: number } };
type RoleFilter = "All" | UserRole;
type StatusFilter = "All" | "Active" | "Suspended";

export function AdminUserManagement() {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<UsersResponse | null>(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (requestedPage = page) => {
    const query = new URLSearchParams({ page: String(requestedPage), limit: "25" });
    if (search) query.set("q", search);
    if (roleFilter !== "All") query.set("role", roleFilter);
    if (statusFilter !== "All") query.set("status", statusFilter);
    const result = await requestAuth<UsersResponse>(`users/admin?${query.toString()}`, { method: "GET" });
    if (result.success) { setData(result.data); setError(null); }
    else setError(result.message);
    setLoading(false);
  }, [page, roleFilter, search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(page); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, page]);

  async function update(account: ManagedUser, change: { role?: UserRole; isActive?: boolean }) {
    setBusyId(account._id); setError(null); setNotice(null);
    const result = await requestAuth<{ user: ManagedUser }>(`users/${account._id}/admin`, { method: "PATCH", body: JSON.stringify(change) });
    if (result.success) {
      setNotice(`${result.data.user.name}’s account was updated.`);
      await load();
    } else setError(result.message);
    setBusyId(null);
  }

  return <Card>
    <CardHeader>
      <CardTitle>User accounts</CardTitle>
      <CardDescription>Search accounts and manage roles and access. Your own admin account is protected from these controls.</CardDescription>
      <div className="grid gap-3 pt-2 sm:grid-cols-[minmax(12rem,1fr)_auto]">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Search users<div className="relative"><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search name, email, or phone" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} /></div></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Status<select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as StatusFilter); setPage(1); }} className="h-10 min-w-36 rounded-lg border border-input bg-background px-3 text-sm text-foreground"><option value="All">All statuses</option><option value="Active">Active</option><option value="Suspended">Suspended</option></select></label>
      </div>
      <div aria-label="Filter by account type" className="flex flex-wrap items-center gap-2 pt-1" role="group"><span className="mr-1 text-xs font-medium text-muted-foreground">Account type</span>{([{ value: "All", label: "All" }, { value: "User", label: "Patients" }, { value: "Operator", label: "Doctors" }, { value: "Admin", label: "Admins" }] as const).map(({ value, label }) => <Button aria-pressed={roleFilter === value} key={value} onClick={() => { setRoleFilter(value); setPage(1); }} size="sm" type="button" variant={roleFilter === value ? "default" : "outline"}>{label}</Button>)}</div>
    </CardHeader>
    <CardContent>
      {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">{notice}</p>}
      {data && !loading && <p className="mb-3 text-xs text-muted-foreground">{data.pagination.total.toLocaleString()} account{data.pagination.total === 1 ? "" : "s"} found</p>}
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading user accounts…</p> : data?.users.length ? <div className="space-y-3">{data.users.map((account) => {
        const self = account._id === currentUser?.id;
        const busy = busyId === account._id;
        return <article key={account._id} className="flex flex-col gap-4 rounded-xl border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0"><p className="font-medium">{account.name}{self && <span className="ml-2 text-xs text-muted-foreground">You</span>}</p><p className="mt-1 text-sm text-muted-foreground">{account.email}{account.phone ? ` · ${account.phone}` : ""}</p><p className="mt-1 text-xs text-muted-foreground">Joined {new Date(account.createdAt).toLocaleDateString()}</p></div>
          <div className="flex flex-wrap items-center gap-2"><Badge variant={account.isActive ? "success" : "outline"}>{account.isActive ? "Active" : "Suspended"}</Badge><label className="sr-only" htmlFor={`role-${account._id}`}>Role for {account.name}</label><select id={`role-${account._id}`} aria-label={`Role for ${account.name}`} disabled={self || busy} value={account.role} onChange={(event) => void update(account, { role: event.target.value as UserRole })} className="h-9 rounded-lg border border-input bg-background px-3 text-sm"><option value="User">Patient</option><option value="Operator">Doctor</option><option value="Admin">Admin</option></select><Button type="button" size="sm" variant={account.isActive ? "destructive" : "outline"} disabled={self || busy} onClick={() => void update(account, { isActive: !account.isActive })}>{busy ? <LoaderCircle className="size-4 animate-spin" /> : <UserCog className="size-4" />}{account.isActive ? "Suspend" : "Reactivate"}</Button></div>
        </article>;
      })}</div> : <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No user accounts match these filters.</p>}
      {data && data.pagination.totalPages > 1 && <nav aria-label="User account pages" className="mt-4 flex items-center justify-center gap-3"><Button type="button" variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {data.pagination.totalPages}</span><Button type="button" variant="outline" size="sm" disabled={page >= data.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</Button></nav>}
      {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load(page)}><RefreshCw className="size-4" />Refresh accounts</Button>}
    </CardContent>
  </Card>;
}
