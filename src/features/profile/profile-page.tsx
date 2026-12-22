"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ProfileForm } from "@/features/profile/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export function ProfilePage() {
  const { status } = useAuth();
  if (status === "loading") return <Card><CardContent className="p-6"><p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking your account…</p></CardContent></Card>;
  if (status !== "authenticated") return <Card><CardHeader><CardTitle>Sign in to manage your profile</CardTitle><CardDescription>Your account details are only available after sign in.</CardDescription></CardHeader><CardContent><Link href="/login?next=%2Fprofile" className={buttonVariants()}>Sign in</Link></CardContent></Card>;
  return <ProfileForm />;
}
