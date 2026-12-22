import { ArrowRight, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getApiData } from "@/lib/api-client";
import type { DoctorSearchResponse, DoctorSummary } from "@/types/directory";

function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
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
        <h3 className="text-lg font-semibold">Dr. {doctor.user.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{doctor.specialty}</p>
        {doctor.department && <p className="mt-1 text-xs text-muted-foreground">{doctor.department.name}</p>}
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden="true" className="size-4 text-primary" />
          {doctor.location.city}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4 mt-5">
          <p className="text-sm text-muted-foreground">
            Consultation <span className="block text-base font-semibold text-foreground">BDT {doctor.consultationFee.toLocaleString("en-BD")}</span>
          </p>
          <Link className={buttonVariants({ size: "sm", variant: "outline" })} href={`/doctors/${doctor._id}`}>
            View profile
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export async function FeaturedDoctorsSection() {
  const result = await getApiData<DoctorSearchResponse>("doctors?limit=100&sortBy=createdAt&sortOrder=desc");
  const featuredDoctors = result.success
    ? [...result.data.doctors]
        .sort((first, second) => second.rating.averageRating - first.rating.averageRating)
        .slice(0, 3)
    : [];

  return (
    <section aria-labelledby="featured-doctors-heading" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">Verified specialists</p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="featured-doctors-heading">
            Meet trusted doctors
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Browse verified professionals and find the right next step for your care.
          </p>
        </div>
        <Link className={buttonVariants({ className: "w-fit gap-2", variant: "outline" })} href="/doctors">
          View all doctors <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {!result.success ? (
        <EmptyState
          description={result.message}
          title="Specialists are temporarily unavailable"
          action={<Link className={buttonVariants({ variant: "outline" })} href="/doctors">Try the doctor directory</Link>}
        />
      ) : featuredDoctors.length === 0 ? (
        <EmptyState description="Please check back soon as verified specialists join CareSync." title="No specialists are listed yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredDoctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor._id} />)}
        </div>
      )}
    </section>
  );
}
