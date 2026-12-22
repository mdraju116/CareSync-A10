"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types/auth";

const dashboardByRole: Record<UserRole, string> = {
  User: "/dashboard/patient",
  Operator: "/dashboard/operator",
  Admin: "/dashboard/admin",
};

export function AuthActions({ mobile = false }: { mobile?: boolean }) {
  const { user, status, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const linkClass = buttonVariants({ size: mobile ? "sm" : "default", variant: "outline" });

  async function handleLogout() {
    setPending(true);
    setMessage("");
    const result = await logout();
    setPending(false);
    if (!result.success) {
      setMessage(result.message || "Unable to sign out right now.");
      return;
    }
    router.replace("/");
  }

  if (status === "loading") return <span aria-label="Checking session" className="h-8 w-20 animate-pulse rounded-lg bg-muted" />;

  return (
    <div className={mobile ? "grid grid-cols-2 gap-2" : "flex items-center gap-2"}>
      {user ? (
        <>
          <Link className={linkClass} href={dashboardByRole[user.role]}>{mobile ? "Dashboard" : user.name}</Link>
          <Link className={buttonVariants({ size: mobile ? "sm" : "default", variant: "ghost" })} href="/profile">Profile</Link>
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
