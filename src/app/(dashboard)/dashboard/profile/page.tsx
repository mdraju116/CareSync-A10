import { ProfileForm } from "@/features/profile/profile-form";

export default function DashboardProfilePage() {
  return <div className="space-y-6">
    <div><p className="text-sm text-muted-foreground">Account</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Profile settings</h1></div>
    <ProfileForm />
  </div>;
}
