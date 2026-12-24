import { ArrowUpRight, CalendarDays, HeartPulse, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DepartmentSection } from "@/features/departments/department-section";
import { FeaturedDoctorsSection } from "@/features/doctors/featured-doctors-section";
import { HomepageJourneySection } from "@/features/home/homepage-journey-section";
import { PatientReviewsSection } from "@/features/home/patient-reviews-section";

export default function Home() {
  return (
    <>
      <main className="bg-background px-5 py-8 text-foreground sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
        <section className="grid items-center gap-12 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-12">
          <div className="care-enter space-y-6">
            <Badge variant="success">
              <ShieldCheck aria-hidden="true" className="mr-1 size-3.5" />
              Care built around you
            </Badge>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Find care that feels <span className="text-primary">in sync.</span>
              </h1>
              <p className="max-w-lg text-base leading-7 text-muted-foreground">
                Connect with verified specialists, compare your options, and choose a visit that works for you.
              </p>
            </div>
            <form action="/doctors" className="grid gap-3 rounded-2xl border bg-card p-3 shadow-lg shadow-primary/5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:items-center" method="get">
              <label className="flex min-w-0 items-center gap-3 px-2">
                <Search aria-hidden="true" className="size-5 shrink-0 text-primary" />
                <span className="sr-only">Search doctors or specialties</span>
                <Input className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0" name="q" placeholder="Doctor or specialty" />
              </label>
              <label className="flex min-w-0 items-center gap-3 border-t px-2 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <MapPin aria-hidden="true" className="size-5 shrink-0 text-primary" />
                <span className="sr-only">City or location</span>
                <Input className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0" name="location" placeholder="City or location" />
              </label>
              <Button className="h-11 gap-2 px-5" type="submit">
                Find care <ArrowUpRight aria-hidden="true" />
              </Button>
            </form>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              A clearer way to find your next step.
            </div>
          </div>

          <Card className="care-float relative isolate overflow-hidden border-primary/15 bg-card shadow-xl shadow-primary/10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-primary/15 blur-3xl" />
            <CardHeader>
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="outline">Personal care, made simpler</Badge>
                <span className="size-2 rounded-full bg-emerald-500" />
              </div>
              <CardTitle className="text-xl">A clear next step</CardTitle>
              <CardDescription>Start by finding a specialist for your needs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative overflow-hidden rounded-xl bg-secondary/70 p-5">
                <div aria-hidden="true" className="absolute -right-4 -top-10 size-40 rounded-full border border-primary/15" />
                <div aria-hidden="true" className="absolute -right-1 -top-7 size-32 rounded-full border border-primary/20" />
                <div className="relative mb-6 flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                    <HeartPulse aria-hidden="true" className="size-6" />
                  </span>
                  <div>
                    <p className="font-semibold">Care, connected</p>
                    <p className="text-xs text-muted-foreground">From search to consultation</p>
                  </div>
                </div>
                <div className="relative grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border bg-card p-3">
                    <Search aria-hidden="true" className="mb-3 size-4 text-primary" />
                    <p className="text-sm font-medium">Explore specialists</p>
                    <p className="mt-1 text-xs text-muted-foreground">Find a provider who fits</p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <CalendarDays aria-hidden="true" className="mb-3 size-4 text-primary" />
                    <p className="text-sm font-medium">Choose a time</p>
                    <p className="mt-1 text-xs text-muted-foreground">See available appointments</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg border bg-card px-4 py-3">
                  <span className="text-sm font-medium">Ready to explore care?</span>
                  <Link className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href="/doctors">
                    Browse doctors <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
        </div>
      </main>
      <FeaturedDoctorsSection />
      <DepartmentSection />
      <HomepageJourneySection />
      <PatientReviewsSection />
    </>
  );
}
