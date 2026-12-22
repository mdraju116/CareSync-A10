import type { ApiEnvelope, ApiResult } from "@/types/api";

const defaultApiBaseUrl = "https://care-sync-a10-backend.vercel.app/api";

export async function getApiData<T>(path: string): Promise<ApiResult<T>> {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || defaultApiBaseUrl).replace(/\/$/, "");

  try {
    const response = await fetch(`${baseUrl}/${path.replace(/^\//, "")}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json()) as ApiEnvelope<T>;

    if (!response.ok || !body.success || body.data === null) {
      return {
        success: false,
        message: body.message || "Care directory data is unavailable right now.",
      };
    }

    return { success: true, data: body.data };
  } catch {
    return {
      success: false,
      message: "We could not reach the care directory. Please try again shortly.",
    };
  }
}
