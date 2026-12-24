export type ToastType = "success" | "error";

export function showToast(message: string, type: ToastType = "success") {
  window.dispatchEvent(new CustomEvent("caresync:toast", { detail: { message, type } }));
}
