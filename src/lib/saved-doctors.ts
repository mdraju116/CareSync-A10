const storageKey = "caresync:saved-doctors:v1";
const changeEvent = "caresync:saved-doctors-change";

export function getSavedDoctorIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function saveDoctorId(doctorId: string, saved: boolean): void {
  if (typeof window === "undefined") return;
  const ids = getSavedDoctorIds().filter((id) => id !== doctorId);
  if (saved) ids.push(doctorId);
  window.localStorage.setItem(storageKey, JSON.stringify(ids));
  window.dispatchEvent(new Event(changeEvent));
}

export function removeSavedDoctorIds(doctorIds: string[]): void {
  if (typeof window === "undefined") return;
  const removed = new Set(doctorIds);
  window.localStorage.setItem(storageKey, JSON.stringify(getSavedDoctorIds().filter((id) => !removed.has(id))));
  window.dispatchEvent(new Event(changeEvent));
}

export function subscribeSavedDoctors(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

export function getSavedDoctorSnapshot(): string {
  return getSavedDoctorIds().join(",");
}
