"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CalendarCheck2, CalendarDays, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type AppointmentSummary = { _id: string };

export function PatientBookingAnalytics() {
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [cancelledCount, setCancelledCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [upcoming, completed, cancelled] = await Promise.all([
      requestAuth<AppointmentSummary[]>("appointments/my/upcoming", { method: "GET" }),
      requestAuth<AppointmentSummary[]>("appointments/my/completed", { method: "GET" }),
      requestAuth<AppointmentSummary[]>("appointments/my/cancelled", { method: "GET" }),
    ]);
    if (!upcoming.success || !completed.success || !cancelled.success) {
      setError(!upcoming.success ? upcoming.message : !completed.success ? completed.message : !cancelled.success ? cancelled.message : "Booking analytics could not be loaded.");
    } else {
      setUpcomingCount(upcoming.data.length);
      setCompletedCount(completed.data.length);
      setCancelledCount(cancelled.data.length);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking analytics</CardTitle>
        <CardDescription>Your upcoming, completed, and cancelled visits.</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border p-5">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarClock aria-hidden="true" className="size-4 text-primary" />Upcoming appointments</p>
            <p className="mt-3 text-3xl font-semibold">{loading ? <LoaderCircle aria-label="Loading upcoming appointments" className="size-6 animate-spin" /> : upcomingCount.toLocaleString()}</p>
            <p className="mt-1 text-xs text-muted-foreground">Scheduled visits that are not completed.</p>
          </div>
          <div className="rounded-xl border p-5">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarCheck2 aria-hidden="true" className="size-4 text-primary" />Completed bookings</p>
            <p className="mt-3 text-3xl font-semibold">{loading ? <LoaderCircle aria-label="Loading completed bookings" className="size-6 animate-spin" /> : completedCount.toLocaleString()}</p>
            <p className="mt-1 text-xs text-muted-foreground">Visits completed with your specialists.</p>
          </div>
          <div className="rounded-xl border p-5">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays aria-hidden="true" className="size-4 text-destructive" />Cancelled appointments</p>
            <p className="mt-3 text-3xl font-semibold">{loading ? <LoaderCircle aria-label="Loading cancelled appointments" className="size-6 animate-spin" /> : cancelledCount.toLocaleString()}</p>
            <p className="mt-1 text-xs text-muted-foreground">Visits cancelled from your schedule.</p>
          </div>
        </div>
        {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load()}><RefreshCw aria-hidden="true" className="size-4" />Refresh analytics</Button>}
      </CardContent>
    </Card>
  );
}
