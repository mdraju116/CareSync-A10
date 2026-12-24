"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CalendarCheck2, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestAuth } from "@/lib/auth-client";

type AppointmentCountsByMode = {
  upcoming: { online: number; inPerson: number };
  completed: { online: number; inPerson: number };
};

type OperatorAnalyticsResponse = { appointmentCountsByMode: AppointmentCountsByMode };

function AppointmentCountCard({
  title,
  online,
  inPerson,
  icon: Icon,
  loading,
}: {
  title: string;
  online: number;
  inPerson: number;
  icon: typeof CalendarClock;
  loading: boolean;
}) {
  const total = online + inPerson;
  return (
    <article className="rounded-xl border p-5">
      <p className="flex items-center gap-2 text-sm text-muted-foreground"><Icon aria-hidden="true" className="size-4 text-primary" />{title}</p>
      <p className="mt-3 text-3xl font-semibold">{loading ? <LoaderCircle aria-label={`Loading ${title.toLowerCase()}`} className="size-6 animate-spin" /> : total.toLocaleString()}</p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-muted px-2.5 py-1.5">Online: <strong>{loading ? "—" : online.toLocaleString()}</strong></span>
        <span className="rounded-full bg-muted px-2.5 py-1.5">In-person: <strong>{loading ? "—" : inPerson.toLocaleString()}</strong></span>
      </div>
    </article>
  );
}

export function OperatorPatientAnalytics() {
  const [counts, setCounts] = useState<AppointmentCountsByMode>({
    upcoming: { online: 0, inPerson: 0 },
    completed: { online: 0, inPerson: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await requestAuth<OperatorAnalyticsResponse>("analytics/operator", { method: "GET" });
    if (result.success) {
      setCounts(result.data.appointmentCountsByMode);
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

  return (
    <Card>
      <CardHeader><CardTitle>Appointment analytics</CardTitle><CardDescription>Upcoming and completed appointments by consultation mode.</CardDescription></CardHeader>
      <CardContent>
        {error && <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <AppointmentCountCard title="Upcoming appointments" online={counts.upcoming.online} inPerson={counts.upcoming.inPerson} icon={CalendarClock} loading={loading} />
          <AppointmentCountCard title="Completed appointments" online={counts.completed.online} inPerson={counts.completed.inPerson} icon={CalendarCheck2} loading={loading} />
        </div>
        {!loading && <Button type="button" variant="ghost" size="sm" className="mt-3" onClick={() => void load()}><RefreshCw aria-hidden="true" className="size-4" />Refresh analytics</Button>}
      </CardContent>
    </Card>
  );
}
