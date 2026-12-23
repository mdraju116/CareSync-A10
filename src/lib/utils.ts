export { cn } from "cn"

export function formatDoctorName(name: string): string {
  const nameWithoutTitle = name.trim().replace(/^(?:dr\.?\s*)+/i, "");
  return nameWithoutTitle ? `Dr. ${nameWithoutTitle}` : "Doctor";
}
