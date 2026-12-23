import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, HeartPulse } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DoctorApprovalBadge } from "@/features/doctors/doctor-approval-badge";
import type { UserRole } from "@/types/auth";

const dashboardCopy: Record<UserRole, { title: string; description: string; panelTitle: string; panelDescription: string; icon: typeof CalendarDays; action?: { href: string; label: string } }> = {
  User: {
    title: "Patient overview",
    description: "Find specialists and keep your upcoming care steps close by.",
    panelTitle: "Your appointments",
    panelDescription: "Your appointment details will appear here after you book a visit.",
    icon: CalendarDays,
    action: { href: "/doctors", label: "Find a specialist" },
  },
  Operator: {
    title: "Doctor workspace",
    description: "A home for your schedule and patient care activity.",
    panelTitle: "Your schedule",
    panelDescription: "Your consultation slots will appear here when you add availability.",
    icon: ClipboardCheck,
  },
  Admin: {
    title: "Admin overview",
    description: "A home for platform operations and account review.",
    panelTitle: "Platform review",
    panelDescription: "Doctor applications and platform activity will appear here as those tools are added.",
    icon: HeartPulse,
  },
};

export function DashboardOverview({ role }: { role: UserRole }) {
  const copy = dashboardCopy[role];
  const Icon = copy.icon;

  return (
    <div>
      <header className="mb-6 lg:hidden">
        <p className="text-sm text-muted-foreground">CareSync dashboard</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{copy.title}</h1>
      </header>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-muted-foreground">{copy.description}</p>
        {role === "Operator" && <DoctorApprovalBadge />}
      </div>
      <Card>
        <CardHeader>
          <span className="mb-3 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-5" /></span>
          <CardTitle>{copy.panelTitle}</CardTitle>
          <CardDescription>{copy.panelDescription}</CardDescription>
        </CardHeader>
        {copy.action && <CardContent><Link className={buttonVariants({ className: "gap-2", variant: "outline" })} href={copy.action.href}>{copy.action.label}<ArrowRight aria-hidden="true" className="size-4" /></Link></CardContent>}
      </Card>
    </div>
  );
}
