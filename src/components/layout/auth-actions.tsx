"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, LayoutDashboard, LogOut, Settings, UserRound, UsersRound } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";
import { showToast } from "@/lib/toast";

const dashboardByRole: Record<UserRole, string> = {
  User: "/dashboard/patient",
  Operator: "/dashboard/operator",
  Admin: "/dashboard/admin",
};

const roleLabel: Record<UserRole, string> = {
  User: "Patient",
  Operator: "Doctor",
  Admin: "Admin",
};

export function AuthActions({ mobile = false }: { mobile?: boolean }) {
  const { user, status, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const accountMenuRef = useRef<HTMLDetailsElement>(null);
  const router = useRouter();
  const linkClass = buttonVariants({ size: mobile ? "sm" : "default", variant: "outline" });

  useEffect(() => {
    if (mobile) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !accountMenuRef.current?.contains(event.target)) {
        if (accountMenuRef.current) accountMenuRef.current.open = false;
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && accountMenuRef.current?.open) {
        accountMenuRef.current.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobile]);

  async function handleLogout() {
    setPending(true);
    setMessage("");
    const result = await logout();
    setPending(false);
    if (!result.success) {
      const errorMessage = result.message || "Unable to sign out right now.";
      setMessage(errorMessage);
      showToast(errorMessage, "error");
      return;
    }
    showToast("You have been signed out.", "success");
    router.replace("/");
  }

  if (status === "loading") return <span aria-label="Checking session" className="h-8 w-20 animate-pulse rounded-lg bg-muted" />;

  if (user && !mobile) {
    return (
      <div className="relative">
        <details className="group" ref={accountMenuRef}>
          <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-border bg-card px-2.5 text-card-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
              {user.avatarUrl ? <Image alt="" className="object-cover" fill sizes="28px" src={user.avatarUrl} /> : <UserRound aria-hidden="true" className="size-4" />}
            </span>
            <span className="max-w-28 truncate text-sm font-medium">{user.name}</span>
            <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary sm:inline">{roleLabel[user.role]}</span>
            <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border bg-card p-2 text-card-foreground shadow-xl shadow-black/10">
            <div className="flex items-center gap-3 border-b px-3 py-3">
              <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
                {user.avatarUrl ? <Image alt="" className="object-cover" fill sizes="40px" src={user.avatarUrl} /> : <UserRound aria-hidden="true" className="size-5" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <AccountLink href={dashboardByRole[user.role]} icon={<LayoutDashboard aria-hidden="true" className="size-4 text-muted-foreground" />}>Dashboard</AccountLink>
            {user.role === "User" && <AccountLink href="/dashboard/patient/appointments" icon={<CalendarDays aria-hidden="true" className="size-4 text-muted-foreground" />}>My Appointments</AccountLink>}
            {user.role === "Operator" && <AccountLink href="/dashboard/operator/my-patient" icon={<UsersRound aria-hidden="true" className="size-4 text-muted-foreground" />}>Schedule Queue</AccountLink>}
            <AccountLink href="/dashboard/profile" icon={<Settings aria-hidden="true" className="size-4 text-muted-foreground" />}>Profile settings</AccountLink>
            <Button className="mt-1 w-full justify-start gap-2 px-3" disabled={pending} onClick={handleLogout} type="button" variant="ghost">
              <LogOut aria-hidden="true" className="size-4 text-muted-foreground" />
              {pending ? "Signing out…" : "Log out"}
            </Button>
            {message && <p className="px-3 pb-2 pt-1 text-xs text-destructive" role="alert">{message}</p>}
          </div>
        </details>
      </div>
    );
  }

  if (user && mobile) {
    return (
      <div className="grid gap-1">
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-2.5">
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
            {user.avatarUrl ? <Image alt="" className="object-cover" fill sizes="36px" src={user.avatarUrl} /> : <UserRound aria-hidden="true" className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <span className="mt-0.5 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{roleLabel[user.role]}</span>
          </div>
        </div>
        <MobileAccountLink href={dashboardByRole[user.role]} icon={<LayoutDashboard aria-hidden="true" className="size-4" />}>Dashboard</MobileAccountLink>
        {user.role === "User" && <MobileAccountLink href="/dashboard/patient/appointments" icon={<CalendarDays aria-hidden="true" className="size-4" />}>My Appointments</MobileAccountLink>}
        {user.role === "Operator" && <MobileAccountLink href="/dashboard/operator/my-patient" icon={<UsersRound aria-hidden="true" className="size-4" />}>Schedule Queue</MobileAccountLink>}
        <MobileAccountLink href="/dashboard/profile" icon={<Settings aria-hidden="true" className="size-4" />}>Profile settings</MobileAccountLink>
        <Button className="mt-1 w-full justify-start gap-2 px-3" disabled={pending} onClick={handleLogout} type="button" variant="ghost">
          <LogOut aria-hidden="true" className="size-4 text-muted-foreground" />{pending ? "Signing out…" : "Log out"}
        </Button>
        {message && <p className="px-3 pb-2 pt-1 text-xs text-destructive" role="alert">{message}</p>}
      </div>
    );
  }

  return (
    <div className={mobile ? "grid grid-cols-2 gap-2" : "flex items-center gap-2"}>
      {user ? (
        <>
          <Link className={linkClass} href={dashboardByRole[user.role]}>{mobile ? "Dashboard" : user.name}</Link>
          <Link className={buttonVariants({ size: mobile ? "sm" : "default", variant: "ghost" })} href="/dashboard/profile">Profile</Link>
          <Button disabled={pending} onClick={handleLogout} size={mobile ? "sm" : "default"} type="button" variant={mobile ? "ghost" : "outline"}>
            {pending ? "Signing out…" : "Log out"}
          </Button>
        </>
      ) : (
        <>
          <Link className={buttonVariants({ size: mobile ? "sm" : "default", variant: mobile ? "outline" : "ghost" })} href="/login">Log in</Link>
          <Link className={buttonVariants({ size: mobile ? "sm" : "default" })} href="/register">{mobile ? "Join CareSync" : "Create account"}</Link>
        </>
      )}
      {message && <p className="col-span-full text-xs text-destructive" role="alert">{message}</p>}
    </div>
  );
}

function AccountLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Link className="mt-1 flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={href} onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; }}>{icon}{children}</Link>;
}

function MobileAccountLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Link className="flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={href}>{icon}{children}</Link>;
}
