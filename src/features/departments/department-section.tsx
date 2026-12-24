import { ArrowRight, HeartPulse, UserRound } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getApiData } from "@/lib/api-client";
import type { DepartmentSummary } from "@/types/directory";

export async function DepartmentSection() {
  const result = await getApiData<DepartmentSummary[]>("departments");

  return (
    <section aria-labelledby="departments-heading" className="bg-muted/40 px-5 py-16 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">Care for every specialty</p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="departments-heading">
              Browse by department
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Explore active departments and find a verified specialist for your needs.
            </p>
          </div>
          <Link className={buttonVariants({ className: "w-fit gap-2", variant: "outline" })} href="/departments">
            All departments <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {!result.success ? (
          <EmptyState
            action={<Link className={buttonVariants({ variant: "outline" })} href="/departments">Browse departments</Link>}
            description={result.message}
            title="Departments are temporarily unavailable"
          />
        ) : result.data.length === 0 ? (
          <EmptyState description="Please check back soon for available specialties." title="No departments are listed yet" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.slice(0, 12).map((department) => (
              <Link className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" href={`/doctors?departmentId=${encodeURIComponent(department._id)}`} key={department._id}>
                <Card className="h-full transition-transform duration-200 group-hover:-translate-y-1 group-hover:shadow-md">
                  <CardContent className="flex h-full items-start gap-4 p-5">
                    <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                      <HeartPulse className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{department.name}</span>
                      <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                        {department.description || `Find verified ${department.name.toLowerCase()} specialists.`}
                      </span>
                    </span>
                    <Badge className="shrink-0 gap-1 border-primary/15 bg-primary/5 text-primary" variant="outline"><UserRound aria-hidden="true" className="size-3.5" />{department.doctorCount ?? 0}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
