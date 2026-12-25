import { toast } from "sonner";

export type ToastType = "success" | "error";

export function showToast(message: string, type: ToastType = "success") {
  if (type === "error") toast.error(message);
  else toast.success(message);
}
