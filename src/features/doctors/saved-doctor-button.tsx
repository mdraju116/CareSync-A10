"use client";

import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { getSavedDoctorSnapshot, saveDoctorId, subscribeSavedDoctors } from "@/lib/saved-doctors";

export function SavedDoctorButton({ doctorId, className }: { doctorId: string; className?: string }) {
  const { status, user } = useAuth();
  const snapshot = useSyncExternalStore(subscribeSavedDoctors, getSavedDoctorSnapshot, () => "");
  if (status !== "authenticated" || user?.role !== "User") return null;
  const saved = snapshot.split(",").includes(doctorId);
  return <Button type="button" size="sm" variant={saved ? "secondary" : "outline"} className={className} aria-pressed={saved} onClick={() => saveDoctorId(doctorId, !saved)}><Heart aria-hidden="true" className={`size-4 ${saved ? "fill-current" : ""}`} />{saved ? "Saved" : "Save specialist"}</Button>;
}
