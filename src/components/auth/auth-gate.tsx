"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HeartPulse, LoaderCircle } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

const roleBySegment: Record<string, UserRole> = {
  patient: "User",
  operator: "Operator",
  admin: "Admin",
};

const dashboardByRole: Record<UserRole, string> = {
  User: "/dashboard/patient",
  Operator: "/dashboard/operator",
  Admin: "/dashboard/admin",
};

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const segment = pathname.split("/")[2] ?? "";
  const requiredRole = roleBySegment[segment];
  const isAuthorized = Boolean(user && (!requiredRole || user.role === requiredRole));

  useEffect(() => {
    if (status === "loading") return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (requiredRole && user.role !== requiredRole) {
      router.replace(dashboardByRole[user.role]);
    }
  }, [pathname, requiredRole, router, status, user]);

  if (status === "loading" || !isAuthorized) {
    return (
      <main aria-busy="true" aria-live="polite" className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-7xl items-center justify-center px-5 py-16 sm:px-8" role="status">
        <div className="w-full max-w-sm rounded-2xl border bg-card px-8 py-10 text-center shadow-sm">
          <div className="relative mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
            <HeartPulse aria-hidden="true" className="size-8" />
            <LoaderCircle aria-hidden="true" className="absolute left-1/2 -top-7 size-6 -translate-x-1/2 animate-spin" />
          </div>
          <p className="font-semibold">{status === "loading" ? "Checking your CareSync session" : "Opening your workspace"}</p>
          <p className="mt-2 text-sm text-muted-foreground">Please wait while we securely load your account.</p>
          <div aria-hidden="true" className="mx-auto mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      </main>
    );
  }

  return children;
}
