"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { getSavedDoctorSnapshot, saveDoctorId, subscribeSavedDoctors } from "@/lib/saved-doctors";

export function SavedDoctorButton({ doctorId, className, compact = false }: { doctorId: string; className?: string; compact?: boolean }) {
  const { status, user } = useAuth();
  const snapshot = useSyncExternalStore(subscribeSavedDoctors, getSavedDoctorSnapshot, () => "");
  if (status !== "authenticated" || user?.role !== "User") return null;
  const saved = snapshot.split(",").includes(doctorId);
  return <Button type="button" size={compact ? "icon-sm" : "sm"} variant={saved ? "secondary" : "outline"} className={className} aria-label={compact ? (saved ? "Remove saved specialist" : "Save specialist") : undefined} aria-pressed={saved} onClick={() => saveDoctorId(doctorId, !saved)}><Heart aria-hidden="true" className={`size-4 ${saved ? "fill-current" : ""}`} />{!compact && (saved ? "Saved" : "Save specialist")}</Button>;
}
