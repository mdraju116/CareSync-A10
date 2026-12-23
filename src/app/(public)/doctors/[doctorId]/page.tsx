import { ArrowLeft, BadgeCheck, CalendarDays, Clock3, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiData } from "@/lib/api-client";
import type { AvailableSlot, DoctorProfile } from "@/types/directory";
import { SavedDoctorButton } from "@/features/doctors/saved-doctor-button";
import { formatDoctorName } from "@/lib/utils";

const objectIdPattern = /^[a-f\d]{24}$/i;

function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-BD", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function SlotCard({ slot, doctorId }: { slot: AvailableSlot; doctorId: string }) {
  const next = new URLSearchParams({ next: `/doctors/${doctorId}?slotId=${slot._id}` });

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium">
          <CalendarDays aria-hidden="true" className="size-4 text-primary" />
          {formatDate(slot.date)}
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock3 aria-hidden="true" className="size-4 text-primary" />
          {slot.startTime}–{slot.endTime}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <Badge variant="secondary">{slot.mode}</Badge>
          <span className="text-sm font-semibold">BDT {slot.consultationFee.toLocaleString("en-BD")}</span>
        </div>
        <Link className={`${buttonVariants({ className: "mt-5 w-full", variant: "default" })}`} href={`/login?${next.toString()}`}>
          Sign in to book
        </Link>
      </CardContent>
    </Card>
  );
}

export default async function DoctorDetailsPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = await params;
  if (!objectIdPattern.test(doctorId)) notFound();

  const [doctorResult, slotsResult] = await Promise.all([
    getApiData<DoctorProfile>(`doctors/${encodeURIComponent(doctorId)}`),
    getApiData<AvailableSlot[]>(`slots?doctorId=${encodeURIComponent(doctorId)}`),
  ]);

  if (!doctorResult.success) {
    return (
      <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <EmptyState
          action={<Link className={buttonVariants({ variant: "outline" })} href="/doctors">Back to doctors</Link>}
          description={doctorResult.message}
          title="Doctor profile is unavailable"
        />
      </main>
    );
  }

  const doctor = doctorResult.data;
  const availableSlots = slotsResult.success ? slotsResult.data.filter((slot) => !slot.isBooked) : [];
  const initials = doctor.user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <Link className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground" href="/doctors">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to doctors
      </Link>

      <section aria-labelledby="doctor-name" className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-card to-primary/5">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-3xl bg-secondary text-2xl font-semibold text-secondary-foreground">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {doctor.isVerified && <Badge variant="success"><BadgeCheck aria-hidden="true" className="mr-1 size-3.5" />Verified specialist</Badge>}
                  {doctor.rating.reviewCount > 0 && (
                    <Badge variant="warning">
                      <Star aria-hidden="true" className="mr-1 size-3 fill-current" />
                      {doctor.rating.averageRating.toFixed(1)} ({doctor.rating.reviewCount} reviews)
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl" id="doctor-name">{formatDoctorName(doctor.user.name)}</h1>
                <SavedDoctorButton className="mt-3" doctorId={doctor._id} />
                <p className="mt-2 text-lg text-primary">{doctor.specialty}</p>
                {doctor.department && <p className="mt-1 text-sm text-muted-foreground">{doctor.department.name}</p>}
                <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{doctor.location.address}, {doctor.location.city}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Consultation details</CardTitle>
            <CardDescription>Fees and clinic details from the verified doctor profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-b pb-4">
              <p className="text-sm text-muted-foreground">Consultation fee</p>
              <p className="mt-1 text-2xl font-semibold">BDT {doctor.consultationFee.toLocaleString("en-BD")}</p>
            </div>
            {doctor.clinicName && (
              <div>
                <p className="text-sm text-muted-foreground">Clinic</p>
                <p className="mt-1 font-medium">{doctor.clinicName}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Registration number</p>
              <p className="mt-1 font-medium">{doctor.registrationNumber}</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="qualifications-heading" className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle id="qualifications-heading">Qualifications</CardTitle>
            <CardDescription>Qualifications listed on this doctor’s profile.</CardDescription>
          </CardHeader>
          <CardContent>
            {doctor.qualifications.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {doctor.qualifications.map((qualification) => (
                  <li className="flex items-start gap-2 text-sm" key={qualification}>
                    <BadgeCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    {qualification}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No qualifications are listed.</p>
            )}
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="available-slots-heading" className="mt-10">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">Appointments</p>
            <h2 className="text-2xl font-semibold tracking-tight" id="available-slots-heading">Available consultation slots</h2>
          </div>
          <p className="text-sm text-muted-foreground">Slot availability is provided by the clinic.</p>
        </div>
        {!slotsResult.success ? (
          <EmptyState title="Availability is temporarily unavailable" description={slotsResult.message} />
        ) : availableSlots.length === 0 ? (
          <EmptyState title="No available slots right now" description="Please check back later for new appointment times." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableSlots.map((slot) => (
              <SlotCard doctorId={doctor._id} key={slot._id} slot={slot} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
