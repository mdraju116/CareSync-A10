"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, CircleDollarSign, LoaderCircle, RefreshCw, Star } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type OperatorAnalyticsData = {
  totalAppointments: number;
  appointmentCounts: Record<string, number>;
  monthlyAppointments: { month: string; appointments: number }[];
  totalRevenue: number;
  paidAppointments: number;
  averageRating: number;
  reviewCount: number;
};

const summary = [
  { key: "appointments", label: "Total appointments", icon: Activity },
  { key: "revenue", label: "Paid revenue", icon: CircleDollarSign },
  { key: "rating", label: "Average rating", icon: Star },
] as const;

export function OperatorAnalytics() {
  const [data, setData] = useState<OperatorAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    const result = await requestAuth<OperatorAnalyticsData>("analytics/operator", { method: "GET" });
    if (result.success) { setData(result.data); setError(null); }
    else setError(result.message);
    setLoading(false);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const maximum = Math.max(1, ...(data?.monthlyAppointments.map((item) => item.appointments) || []));
  function value(key: (typeof summary)[number]["key"]): string {
    if (!data) return "—";
    if (key === "appointments") return data.totalAppointments.toLocaleString();
    if (key === "revenue") return `৳${data.totalRevenue.toLocaleString()}`;
    return `${data.averageRating.toFixed(1)} / 5`;
  }

  return <Card>
    <CardHeader><CardTitle>Practice analytics</CardTitle><CardDescription>Appointment volume, paid revenue and patient ratings.</CardDescription></CardHeader>
    <CardContent>
      {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading analytics…</p> : error ? <div><p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p><Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => void load()}><RefreshCw className="size-4" />Try again</Button></div> : data && <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">{summary.map(({ key, label, icon: Icon }) => <div key={key} className="rounded-xl border p-4"><p className="flex items-center gap-2 text-sm text-muted-foreground"><Icon aria-hidden="true" className="size-4 text-primary" />{label}</p><p className="mt-2 text-2xl font-semibold">{value(key)}</p>{key === "revenue" ? <p className="mt-1 text-xs text-muted-foreground">{data.paidAppointments} paid visits</p> : key === "rating" ? <p className="mt-1 text-xs text-muted-foreground">{data.reviewCount} patient reviews</p> : <p className="mt-1 text-xs text-muted-foreground">Confirmed visits and paid cancellations</p>}</div>)}</div>
        <section aria-label="Monthly appointment volume" className="rounded-xl border p-4"><h3 className="font-medium">Monthly appointments</h3>{data.monthlyAppointments.length ? <div role="img" aria-label={data.monthlyAppointments.map((item) => `${item.month}: ${item.appointments} appointments`).join(", ")} className="mt-4 flex h-48 items-end gap-2 overflow-x-auto border-b border-l px-2 pb-0 pt-3">{data.monthlyAppointments.slice(-12).map((item) => <div key={item.month} title={`${item.month}: ${item.appointments} appointments`} className="flex h-full min-w-12 flex-1 flex-col items-center justify-end gap-2"><span className="text-xs text-muted-foreground">{item.appointments}</span><div className="w-full max-w-12 rounded-t-md bg-primary/80" style={{ height: `${Math.max(4, (item.appointments / maximum) * 75)}%` }} /><span className="mb-2 text-xs text-muted-foreground">{item.month.slice(5)}</span></div>)}</div> : <p className="mt-3 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Monthly appointment totals will appear here as visits are recorded.</p>}</section>
        <section><h3 className="mb-3 font-medium">Appointment statuses</h3>{Object.keys(data.appointmentCounts).length ? <div className="flex flex-wrap gap-2">{Object.entries(data.appointmentCounts).map(([status, count]) => <span key={status} className="rounded-full bg-muted px-3 py-1.5 text-sm">{status}: <strong>{count}</strong></span>)}</div> : <p className="text-sm text-muted-foreground">No appointments have been recorded yet.</p>}</section>
      </div>}
      {!loading && !error && data && <button type="button" onClick={() => void load()} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-4")}><RefreshCw aria-hidden="true" className="mr-2 size-4" />Refresh analytics</button>}
    </CardContent>
  </Card>;
}
