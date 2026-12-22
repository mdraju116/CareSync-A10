import type { ReactNode } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DashboardAccessLayout({ children }: { children: ReactNode }) {
  return <AuthGate><DashboardShell>{children}</DashboardShell></AuthGate>;
}
