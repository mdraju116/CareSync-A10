"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, CircleDollarSign, ClipboardList, HeartPulse, LayoutDashboard, LifeBuoy, LogOut, Menu, Plus, Search, Settings, Star, UserRound, UsersRound, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

const dashboardByRole: Record<UserRole, string> = {
  User: "/dashboard/patient",
  Operator: "/dashboard/operator",
  Admin: "/dashboard/admin",
};

const roleLabels: Record<UserRole, string> = {
  User: "Patient",
  Operator: "Doctor",
  Admin: "Administrator",
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  if (!user) return null;

  const overviewHref = dashboardByRole[user.role];
  const compactAdminNavigation = user.role === "Admin";
  const navigation = [
    { href: overviewHref, label: "Dashboard", icon: LayoutDashboard },
    user.role === "Operator"
      ? { href: "/dashboard/operator/my-patient", label: "My Patients", icon: UsersRound }
      : user.role === "User"
        ? { href: "/dashboard/patient/appointments", label: "My Appointments", icon: ClipboardList }
        : user.role === "Admin"
          ? { href: "/dashboard/admin/users", label: "User Management", icon: UsersRound }
          : { href: "/doctors", label: "Find specialists", icon: Search },
    ...(user.role === "Admin" ? [{ href: "/dashboard/admin/departments", label: "Add Department", icon: Plus }] : []),
    ...(user.role === "Operator" ? [{ href: "/dashboard/operator/my-slots", label: "My Slots", icon: CalendarDays }] : []),
    ...(user.role === "User" ? [{ href: "/dashboard/patient/payment-history", label: "Payment history", icon: CircleDollarSign }] : []),
    ...(user.role === "Operator" ? [{ href: "/dashboard/operator/payment-history", label: "Transactions", icon: CircleDollarSign }] : []),
    ...(user.role === "Admin" ? [{ href: "/dashboard/admin/appointments", label: "All Appointments", icon: CalendarDays }] : []),
    ...(user.role === "Admin" ? [{ href: "/dashboard/admin/transactions", label: "All Transactions", icon: CircleDollarSign }] : []),
    ...(user.role === "Admin" ? [{ href: "/dashboard/admin/support", label: "Support requests", icon: LifeBuoy }] : []),
    ...(user.role === "Admin" ? [{ href: "/dashboard/admin/reviews", label: "Review requests", icon: Star }] : []),
    ...(user.role === "Operator" ? [{ href: "/dashboard/operator/reviews", label: "Reviews", icon: Star }] : []),
    { href: "/dashboard/profile", label: "Profile settings", icon: Settings },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");
    const result = await logout();
    setLoggingOut(false);
    if (!result.success) {
      setLogoutError(result.message || "Unable to sign out right now.");
      return;
    }
    router.replace("/");
  }

  function renderNavigation(mobile = false) {
    return (
      <>
        <nav aria-label={mobile ? "Dashboard mobile navigation" : "Dashboard navigation"} className={`flex flex-col ${compactAdminNavigation ? "gap-0.5" : "gap-1"}`}>
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== overviewHref && pathname.startsWith(`${href}/`));
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 ${compactAdminNavigation ? "py-1.5" : "py-2.5"} text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                href={href}
                key={href}
                onClick={mobile ? () => setMobileMenuOpen(false) : undefined}
              >
                <Icon aria-hidden="true" className="size-4" />{label}
              </Link>
            );
          })}
        </nav>
        <Button className="mt-2 w-full justify-start gap-3 px-3" disabled={loggingOut} onClick={() => void handleLogout()} type="button" variant="ghost">
          <LogOut aria-hidden="true" className="size-4" />
          {loggingOut ? "Signing out…" : "Log out"}
        </Button>
        {logoutError && <p className="px-3 pt-1 text-xs text-destructive" role="alert">{logoutError}</p>}
      </>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <header className="mb-5 flex items-center justify-between gap-4 rounded-2xl border bg-card px-4 py-3 shadow-sm lg:hidden">
          <Link aria-label="CareSync home" className="flex items-center gap-2 font-semibold" href="/">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><HeartPulse aria-hidden="true" className="size-5" /></span>
            CareSync
          </Link>
          <Button aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? "Close dashboard navigation" : "Open dashboard navigation"} onClick={() => setMobileMenuOpen((open) => !open)} size="icon" type="button" variant="outline">
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </header>

        {mobileMenuOpen && <div className="mb-5 rounded-2xl border bg-card p-3 shadow-sm lg:hidden">{renderNavigation(true)}</div>}

        <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-7">
          <aside className="hidden lg:block">
            <div className={`sticky ${compactAdminNavigation ? "top-20 space-y-3" : "top-24 space-y-5"} rounded-2xl border bg-card p-4 shadow-sm`}>
              <Link aria-label="CareSync home" className="flex items-center gap-2 px-1 font-semibold" href="/">
                <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><HeartPulse aria-hidden="true" className="size-5" /></span>
                CareSync
              </Link>
              <div className={`flex items-center gap-3 border-y ${compactAdminNavigation ? "py-3" : "py-4"}`}>
                <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
                  {user.avatarUrl ? <Image alt="" className="object-cover" fill sizes="40px" src={user.avatarUrl} /> : <UserRound aria-hidden="true" className="size-5" />}
                </span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold">{user.name}</span><span className="block truncate text-xs text-muted-foreground">{user.email}</span></span>
              </div>
              <div><Badge variant="secondary">{roleLabels[user.role]}</Badge></div>
              {renderNavigation()}
              <Link className="flex h-8 items-center justify-center rounded-lg border bg-background px-2.5 text-sm font-medium hover:bg-muted" href="/">Return to CareSync</Link>
            </div>
          </aside>

          <main className="min-w-0">
            <header className="mb-6 hidden lg:block">
              <p className="text-sm text-muted-foreground">{roleLabels[user.role]} workspace</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">Welcome, {user.name}</h1>
            </header>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
