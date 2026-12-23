"use client";

import Link from "next/link";
import { LayoutDashboard, LoaderCircle } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ProfileForm } from "@/features/profile/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import type { UserRole } from "@/types/auth";

const dashboardByRole: Record<UserRole, string> = {
  User: "/dashboard/patient",
  Operator: "/dashboard/operator",
  Admin: "/dashboard/admin",
};

export function ProfilePage() {
  const { status, user } = useAuth();
  if (status === "loading") return <Card><CardContent className="p-6"><p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking your account…</p></CardContent></Card>;
  if (status !== "authenticated") return <Card><CardHeader><CardTitle>Sign in to manage your profile</CardTitle><CardDescription>Your account details are only available after sign in.</CardDescription></CardHeader><CardContent><Link href="/login?next=%2Fprofile" className={buttonVariants()}>Sign in</Link></CardContent></Card>;
  if (!user) return null;
  return (
    <div className="space-y-5">
      <Link className={buttonVariants({ variant: "outline", className: "gap-2" })} href={dashboardByRole[user.role]}>
        <LayoutDashboard aria-hidden="true" className="size-4" />
        Back to dashboard
      </Link>
      <ProfileForm />
    </div>
  );
}
