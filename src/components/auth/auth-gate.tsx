"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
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
      <main aria-live="polite" className="mx-auto grid min-h-72 w-full max-w-7xl place-items-center px-5 py-16 sm:px-8" role="status">
        <p className="text-sm text-muted-foreground">Checking your CareSync session…</p>
      </main>
    );
  }

  return children;
}
