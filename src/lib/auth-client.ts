import type { ApiEnvelope, ApiResult } from "@/types/api";
import type { AuthUser, RegisterAccount } from "@/types/auth";

type AuthPayload = { user: AuthUser };

function apiUrl(path: string): string {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "https://care-sync-a10-backend.vercel.app/api").replace(/\/$/, "");
  return `${baseUrl}/${path.replace(/^\//, "")}`;
}

export async function requestAuth<T>(path: string, init: RequestInit, requireData = true, timeoutMs = 10_000): Promise<ApiResult<T>> {
  try {
    const response = await fetch(apiUrl(path), {
      ...init,
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "Content-Type": "application/json", ...init.headers },
    });
    const body = (await response.json()) as ApiEnvelope<T>;
    if (!response.ok || !body.success || (requireData && body.data === null)) {
      return { success: false, message: body.message || "The request could not be completed." };
    }
    return { success: true, data: body.data as T };
  } catch {
    return { success: false, message: "We could not reach CareSync. Please try again shortly." };
  }
}

export function getCurrentUser(): Promise<ApiResult<AuthPayload>> {
  return requestAuth<AuthPayload>("auth/me", { method: "GET" });
}

export function loginAccount(email: string, password: string): Promise<ApiResult<AuthPayload>> {
  return requestAuth<AuthPayload>("auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function loginWithGoogle(idToken: string): Promise<ApiResult<AuthPayload>> {
  return requestAuth<AuthPayload>("auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
}

export function registerAccount(account: RegisterAccount): Promise<ApiResult<AuthPayload>> {
  return requestAuth<AuthPayload>("auth/register", {
    method: "POST",
    body: JSON.stringify(account),
  });
}

export function logoutAccount(): Promise<ApiResult<null>> {
  return requestAuth<null>("auth/logout", { method: "POST" }, false);
}
