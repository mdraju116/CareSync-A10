import { MapPin, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SavedDoctorButton } from "@/features/doctors/saved-doctor-button";
import { formatDoctorName } from "@/lib/utils";
import type { DoctorSummary } from "@/types/directory";

export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  const initials = doctor.user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="h-full transition-transform duration-200 hover:-translate-y-1 hover:shadow-md">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-lg font-semibold text-secondary-foreground">
            {initials}
          </span>
          <div className="flex flex-col items-end gap-2">
            {doctor.isVerified && <Badge variant="success">Verified</Badge>}
            {doctor.rating.reviewCount > 0 && (
              <Badge variant="warning">
                <Star aria-hidden="true" className="mr-1 size-3 fill-current" />
                {doctor.rating.averageRating.toFixed(1)}
                <span className="ml-1 font-normal">({doctor.rating.reviewCount})</span>
              </Badge>
            )}
          </div>
        </div>
        <h3 className="text-lg font-semibold">{formatDoctorName(doctor.user.name)}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{doctor.specialty}</p>
        {doctor.department && <p className="mt-1 text-xs text-muted-foreground">{doctor.department.name}</p>}
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 text-primary" />
          {doctor.location.city}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Consultation <span className="block text-base font-semibold text-foreground">BDT {doctor.consultationFee.toLocaleString("en-BD")}</span>
          </p>
          <div className="flex flex-col items-end gap-2"><Link className={buttonVariants({ size: "sm", variant: "outline" })} href={`/doctors/${doctor._id}`}>View profile</Link><SavedDoctorButton doctorId={doctor._id} /></div>
        </div>
      </CardContent>
    </Card>
  );
}
