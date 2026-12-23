"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { DoctorCard } from "@/features/doctors/doctor-card";
import { getApiData } from "@/lib/api-client";
import { getSavedDoctorSnapshot, removeSavedDoctorIds, subscribeSavedDoctors } from "@/lib/saved-doctors";
import { useAuth } from "@/providers/auth-provider";
import type { DoctorProfile } from "@/types/directory";

export function SavedDoctorsSection() {
  const { user } = useAuth();
  const ownerId = user?.id || "guest";
  const subscribe = useCallback((listener: () => void) => subscribeSavedDoctors(ownerId, listener), [ownerId]);
  const getSnapshot = useCallback(() => getSavedDoctorSnapshot(ownerId), [ownerId]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const savedIds = snapshot ? snapshot.split(",") : [];
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unavailableIds, setUnavailableIds] = useState<string[]>([]);

  useEffect(() => {
    const ids = snapshot ? snapshot.split(",") : [];
    let active = true;
    const timer = window.setTimeout(() => {
      if (!ids.length) {
        setDoctors([]);
        setUnavailableIds([]);
        setError(null);
        setLoading(false);
        return;
      }
      void Promise.all(ids.map((id) => getApiData<DoctorProfile>(`doctors/${encodeURIComponent(id)}`))).then((results) => {
        if (!active) return;
        const available = results.flatMap((result) => result.success ? [result.data] : []);
        setDoctors(available);
        setUnavailableIds(results.flatMap((result, index) => result.success ? [] : [ids[index]]));
        setError(available.length === results.length ? null : `${results.length - available.length} saved profile${results.length - available.length === 1 ? " is" : "s are"} no longer available.`);
        setLoading(false);
      });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [ownerId, snapshot]);

  return <section aria-labelledby="saved-doctors-heading" className="mt-8">
    <h2 id="saved-doctors-heading" className="mb-4 text-xl font-semibold tracking-tight">Saved specialists</h2>
    {error && <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm text-muted-foreground"><span>{error}</span>{unavailableIds.length > 0 && <button type="button" onClick={() => removeSavedDoctorIds(unavailableIds, ownerId)} className="font-medium text-foreground underline underline-offset-4">Remove unavailable entries</button>}</div>}
    {loading ? <p className="text-sm text-muted-foreground">Loading saved specialists…</p> : doctors.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{doctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor._id} />)}</div> : <EmptyState description="Save a specialist from the directory or profile page. Saved specialists are stored in this browser for this account." title={savedIds.length ? "Saved profiles are unavailable" : "No saved specialists yet"} />}
  </section>;
}
