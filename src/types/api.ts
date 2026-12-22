export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T | null;
};

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; message: string };
