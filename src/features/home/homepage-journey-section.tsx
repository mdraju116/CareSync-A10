import { ArrowRight, BadgeCheck, CalendarCheck, ClipboardList, Search } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const journeySteps = [
  {
    number: "01",
    title: "Explore specialists",
    description: "Search verified doctors by specialty and location.",
    icon: Search,
  },
  {
    number: "02",
    title: "Choose a time",
    description: "Review a doctor's profile, consultation fee, and available slots.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Book your visit",
    description: "Select an appointment and follow the booking steps.",
    icon: BadgeCheck,
  },
  {
    number: "04",
    title: "Keep track",
    description: "Check appointment updates and your next steps in one place.",
    icon: ClipboardList,
  },
];

const careFeatures = [
  { value: "Verified", label: "specialist profiles" },
  { value: "Visible", label: "consultation fees" },
  { value: "Available", label: "appointment slots" },
  { value: "Trackable", label: "appointment updates" },
];

export function HomepageJourneySection() {
  return (
    <>
      <section aria-labelledby="how-it-works-heading" className="px-5 pt-16 pb-4 sm:px-8 lg:px-10 lg:pt-20">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="mb-2 text-sm font-semibold text-primary">Simple from the start</p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="how-it-works-heading">
              How CareSync works
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              A clear path from finding a specialist to keeping up with your appointment.
            </p>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {journeySteps.map(({ number, title, description, icon: Icon }) => (
              <li className="h-full" key={number}>
                <Card className="h-full border-border/80">
                  <CardContent className="p-5">
                    <div className="mb-6 flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-muted-foreground">{number}</span>
                    </div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 pt-0 pb-14 sm:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 rounded-3xl border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-semibold text-primary">Your next step starts here</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Explore care at your pace.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Browse specialist profiles and choose what you would like to learn more about.
            </p>
          </div>
          <Link className={buttonVariants({ className: "w-fit gap-2", size: "lg" })} href="/doctors">
            Find a specialist <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="care-features-heading" className="bg-secondary/55 px-5 py-14 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold text-primary">Care with more clarity</p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="care-features-heading">
                Know what to expect
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-muted-foreground">
              Review specialist details and follow your booking from one place.
            </p>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {careFeatures.map((feature) => (
              <div className="bg-card p-5 sm:p-6" key={feature.value}>
                <dt className="text-xl font-semibold tracking-tight text-primary">{feature.value}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{feature.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

    </>
  );
}
