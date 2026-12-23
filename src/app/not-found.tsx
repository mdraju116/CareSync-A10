"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, HeartPulse, Search, Stethoscope } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function NotFound() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function searchDoctors(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = new URLSearchParams();
    if (query.trim()) search.set("q", query.trim());
    router.push(`/doctors${search.size ? `?${search.toString()}` : ""}`);
  }

  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden px-5 py-14 sm:px-8 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <section className="care-enter">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm">
            <span className="grid size-6 place-items-center rounded-full bg-primary/10 text-primary"><HeartPulse aria-hidden="true" className="size-4" /></span>
            CareSync page not found
          </div>
          <p className="text-8xl font-bold leading-none tracking-[-0.08em] text-primary sm:text-9xl">404</p>
          <h1 className="mt-5 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">This page missed its appointment.</h1>
          <p className="mt-4 max-w-lg leading-7 text-muted-foreground">The address may have changed, or the page may have moved. Let’s help you find the right care.</p>

          <form className="mt-7 flex max-w-xl gap-2 rounded-2xl border bg-card p-2 shadow-lg shadow-primary/5" onSubmit={searchDoctors} role="search">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search doctors or specialties</span>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="h-10 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0" maxLength={100} onChange={(event) => setQuery(event.target.value)} placeholder="Search doctors or specialties" value={query} />
            </label>
            <Button className="h-10 gap-2 px-4" type="submit"><Search aria-hidden="true" className="size-4" /><span className="hidden sm:inline">Search</span></Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link className={buttonVariants({ className: "gap-2", size: "lg" })} href="/"><HeartPulse aria-hidden="true" className="size-4" />Go home</Link>
            <Button className="gap-2" onClick={() => router.back()} size="lg" variant="outline"><ArrowLeft aria-hidden="true" className="size-4" />Go back</Button>
          </div>
        </section>

        <Card className="care-float overflow-hidden border-primary/15 bg-card/90 shadow-xl shadow-primary/10">
          <CardContent className="p-6 sm:p-8">
            <div className="relative mx-auto mb-7 grid aspect-square max-w-64 place-items-center rounded-full border border-primary/15 bg-secondary/50">
              <div aria-hidden="true" className="absolute inset-5 rounded-full border border-dashed border-primary/25 motion-safe:animate-[spin_30s_linear_infinite]" />
              <div aria-hidden="true" className="absolute inset-12 rounded-full border border-primary/15" />
              <span className="relative grid size-24 place-items-center rounded-[2rem] bg-primary text-primary-foreground shadow-xl shadow-primary/25"><Stethoscope aria-hidden="true" className="size-11" /></span>
              <span className="absolute right-8 top-8 grid size-10 place-items-center rounded-full border bg-card text-primary"><Search aria-hidden="true" className="size-4" /></span>
              <span className="absolute bottom-8 left-7 grid size-10 place-items-center rounded-full border bg-card text-primary"><HeartPulse aria-hidden="true" className="size-4" /></span>
            </div>
            <p className="text-center text-sm font-semibold text-primary">A good place to start</p>
            <h2 className="mt-2 text-center text-xl font-semibold">Find your next step in care</h2>
            <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-6 text-muted-foreground">Explore verified specialists, browse care departments, or return to the homepage.</p>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <Link className={buttonVariants({ className: "justify-between", variant: "outline" })} href="/doctors">Find a specialist<ArrowRight aria-hidden="true" className="size-4" /></Link>
              <Link className={buttonVariants({ className: "justify-between", variant: "outline" })} href="/departments">Browse departments<ArrowRight aria-hidden="true" className="size-4" /></Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
