import { MapPin, Star } from "lucide-react";
import Image from "next/image";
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
  const displayName = formatDoctorName(doctor.user.name);

  return (
    <Card className="h-full transition-transform duration-200 hover:-translate-y-1 hover:shadow-md">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <span aria-hidden={!doctor.user.avatarUrl} className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary text-lg font-semibold text-secondary-foreground">
            {doctor.user.avatarUrl ? <Image alt="" className="object-cover" fill sizes="56px" src={doctor.user.avatarUrl} /> : initials}
          </span>
          <div className="flex items-center gap-2">
            {doctor.isVerified && <Badge variant="success">Verified</Badge>}
            {doctor.rating.reviewCount > 0 && (
              <Badge variant="warning">
                <Star aria-hidden="true" className="mr-1 size-3 fill-current" />
                {doctor.rating.averageRating.toFixed(1)}
                <span className="ml-1 font-normal">({doctor.rating.reviewCount})</span>
              </Badge>
            )}
            <SavedDoctorButton className="rounded-full" compact doctorId={doctor._id} />
          </div>
        </div>
        <h3 className="text-lg font-semibold">{displayName}</h3>
        {doctor.department && <p className="mt-1 text-sm text-muted-foreground">{doctor.department.name}</p>}
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 text-primary" />
          {doctor.location.city}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2.5">
          <p className="text-sm text-muted-foreground">Consultation fee</p>
          <p className="font-semibold text-foreground">BDT {doctor.consultationFee.toLocaleString("en-BD")}</p>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 border-t pt-4">
          <Link className={buttonVariants({ size: "sm", variant: "outline" })} href={`/doctors/${doctor._id}`}>View profile</Link>
          <Link className={buttonVariants({ size: "sm" })} href={`/doctors/${doctor._id}#available-slots-heading`}>Book a slot</Link>
        </div>
      </CardContent>
    </Card>
  );
}
