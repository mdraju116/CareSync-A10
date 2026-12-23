const storagePrefix = "caresync:saved-doctors:v2:";
const changeEvent = "caresync:saved-doctors-change";

function keyFor(ownerId: string): string {
  return `${storagePrefix}${encodeURIComponent(ownerId)}`;
}

export function getSavedDoctorIds(ownerId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(keyFor(ownerId)) || "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function notifySavedDoctorsChanged(ownerId: string): void {
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: { ownerId } }));
}

export function saveDoctorId(doctorId: string, saved: boolean, ownerId: string): void {
  if (typeof window === "undefined") return;
  const ids = getSavedDoctorIds(ownerId).filter((id) => id !== doctorId);
  if (saved) ids.push(doctorId);
  window.localStorage.setItem(keyFor(ownerId), JSON.stringify(ids));
  notifySavedDoctorsChanged(ownerId);
}

export function removeSavedDoctorIds(doctorIds: string[], ownerId: string): void {
  if (typeof window === "undefined") return;
  const removed = new Set(doctorIds);
  window.localStorage.setItem(keyFor(ownerId), JSON.stringify(getSavedDoctorIds(ownerId).filter((id) => !removed.has(id))));
  notifySavedDoctorsChanged(ownerId);
}

export function subscribeSavedDoctors(ownerId: string, listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const storageKey = keyFor(ownerId);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) listener();
  };
  const onSavedDoctorsChange = (event: Event) => {
    if ((event as CustomEvent<{ ownerId: string }>).detail?.ownerId === ownerId) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onSavedDoctorsChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onSavedDoctorsChange);
  };
}

export function getSavedDoctorSnapshot(ownerId: string): string {
  return getSavedDoctorIds(ownerId).join(",");
}
