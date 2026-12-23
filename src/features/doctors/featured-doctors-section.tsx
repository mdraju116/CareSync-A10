import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { DoctorCard } from "@/features/doctors/doctor-card";
import { getApiData } from "@/lib/api-client";
import type { DoctorSearchResponse } from "@/types/directory";

export async function FeaturedDoctorsSection() {
  const result = await getApiData<DoctorSearchResponse>("doctors?limit=100&sortBy=createdAt&sortOrder=desc");
  const featuredDoctors = result.success
    ? [...result.data.doctors]
        .sort((first, second) => second.rating.averageRating - first.rating.averageRating)
        .slice(0, 3)
    : [];

  return (
    <section aria-labelledby="featured-doctors-heading" className="px-5 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-6xl">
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
      </div>
    </section>
  );
}
