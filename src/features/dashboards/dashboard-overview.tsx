import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, HeartPulse } from "lucide-react";
import { PatientBookingAnalytics } from "@/features/dashboards/patient-booking-analytics";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DoctorApprovalBadge } from "@/features/doctors/doctor-approval-badge";
import type { UserRole } from "@/types/auth";

const dashboardCopy: Record<UserRole, { title: string; description: string; panelTitle: string; panelDescription: string; icon: typeof CalendarDays; action?: { href: string; label: string } }> = {
  User: {
    title: "Patient overview",
    description: "Your appointment activity at a glance.",
    panelTitle: "Booking analytics",
    panelDescription: "Your upcoming appointments and completed visits.",
    icon: CalendarDays,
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
    panelDescription: "Review doctor applications and platform activity from this dashboard.",
    icon: HeartPulse,
  },
};

export function DashboardOverview({ role }: { role: UserRole }) {
  const copy = dashboardCopy[role];
  const Icon = copy.icon;

  if (role === "User") {
    return (
      <div>
        <header className="mb-6 lg:hidden">
          <p className="text-sm text-muted-foreground">CareSync dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{copy.title}</h1>
        </header>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-6 text-muted-foreground">{copy.description}</p>
        </div>
        <PatientBookingAnalytics />
      </div>
    );
  }

  if (role === "Admin") {
    return (
      <div>
        <header className="mb-6 lg:hidden">
          <p className="text-sm text-muted-foreground">CareSync dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{copy.title}</h1>
        </header>
        <p className="mb-6 text-sm leading-6 text-muted-foreground">{copy.description}</p>
      </div>
    );
  }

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
