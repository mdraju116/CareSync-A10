import type { Metadata } from "next";
import { ProfilePage } from "@/features/profile/profile-page";

export const metadata: Metadata = { title: "My profile", description: "Manage your CareSync account details and profile photo." };

export default function ProfileRoute() {
  return <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10"><h1 className="mb-6 text-3xl font-semibold tracking-tight">My profile</h1><ProfilePage /></main>;
}
