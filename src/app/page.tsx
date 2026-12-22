import { ArrowUpRight, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Home() {
  return (
    <main className="min-h-screen bg-background px-5 py-8 text-foreground sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
        <header className="flex items-center justify-between">
          <Link className="flex items-center gap-2.5 font-semibold tracking-tight" href="/">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <HeartPulse aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg">CareSync</span>
          </Link>
          <ThemeToggle />
        </header>

        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <Badge variant="success">
              <ShieldCheck aria-hidden="true" className="mr-1 size-3.5" />
              Care built around you
            </Badge>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Your health journey, <span className="text-primary">in sync.</span>
              </h1>
              <p className="max-w-lg text-base leading-7 text-muted-foreground">
                Find trusted specialists, book a time that works, and keep your care in one place.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input aria-label="Search specialties" placeholder="Search a specialty or doctor" />
              <Button className="h-10 gap-2 px-5">
                Find care <ArrowUpRight aria-hidden="true" />
              </Button>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              A clearer way to find your next step.
            </div>
          </div>

          <Card className="overflow-hidden border-primary/15 bg-card shadow-lg shadow-primary/5">
            <CardHeader>
              <div className="mb-2 flex items-center justify-between">
                <Badge variant="outline">Care overview</Badge>
                <span className="text-xs text-muted-foreground">Your care, connected</span>
              </div>
              <CardTitle className="text-xl">A good place to begin</CardTitle>
              <CardDescription>Explore care options that fit your needs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-muted/70 p-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="font-medium">Your next steps</span>
                  <Badge>Getting started</Badge>
                </div>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                      <HeartPulse aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">Find a specialist</p>
                      <p className="text-xs text-muted-foreground">Browse verified care providers</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                      <ShieldCheck aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">Book with confidence</p>
                      <p className="text-xs text-muted-foreground">See availability and fees upfront</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
