"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, HeartHandshake, Stethoscope } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReviewCard } from "@/features/reviews/review-card";
import type { PublicReview } from "@/types/reviews";

type ReviewTrustMetrics = { completedConsultations: number; satisfactionRate: number; reviewCount: number };

export function TestimonialCarousel({ reviews, error, metrics }: { reviews: PublicReview[]; error?: string; metrics?: ReviewTrustMetrics }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const swipeStartX = useRef<number | null>(null);
  const activeReview = reviews[activeIndex];

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + reviews.length) % reviews.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % reviews.length);
  }

  function startSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return;
    swipeStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    if (swipeStartX.current === null) return;
    const distance = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (distance <= -50) showNext();
    else if (distance >= 50) showPrevious();
  }

  return (
    <section aria-labelledby="patient-reviews-heading" className="px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">Feedback after completed visits</p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="patient-reviews-heading">Patient reviews</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Reviews come from patients who completed an appointment with a CareSync specialist.</p>
          </div>
          <Link className={buttonVariants({ variant: "outline" })} href="/reviews">See all reviews</Link>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-stretch">
          <div aria-label="CareSync trust metrics" className="grid gap-3 lg:grid-rows-2">
            <div className="flex flex-col justify-center rounded-2xl border bg-card px-5 py-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><Stethoscope aria-hidden="true" className="size-4 text-primary" />Completed consultations</p>
              <p className="mt-2 text-2xl font-semibold">{metrics ? metrics.completedConsultations.toLocaleString() : "—"}</p>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border bg-card px-5 py-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><HeartHandshake aria-hidden="true" className="size-4 text-primary" />Patient satisfaction</p>
              <p className="mt-2 text-2xl font-semibold">{metrics?.reviewCount ? `${metrics.satisfactionRate.toFixed(1)}%` : "Awaiting reviews"}</p>
              <p className="mt-1 text-xs text-muted-foreground">Reviews rated 4 or 5 stars</p>
            </div>
          </div>

          {activeReview ? (
            <Card aria-label="Patient reviews" aria-roledescription="carousel" className="overflow-hidden border-primary/15 bg-gradient-to-br from-card to-primary/5 shadow-md" role="region">
              <CardContent className="p-5 sm:p-7">
                <div aria-label={`Review ${activeIndex + 1} of ${reviews.length}`} aria-live="polite" aria-roledescription="slide" className="touch-pan-y" onPointerCancel={() => { swipeStartX.current = null; }} onPointerDown={startSwipe} onPointerUp={finishSwipe} role="group">
                  <ReviewCard review={activeReview} />
                </div>
                {reviews.length > 1 && <div className="mt-5 flex items-center justify-between gap-4">
                  <p className="text-xs text-muted-foreground">Swipe or drag to browse · Review {activeIndex + 1} of {reviews.length}</p>
                  <div className="flex gap-2">
                    <Button aria-label="Previous patient review" onClick={showPrevious} size="icon" type="button" variant="outline"><ArrowLeft aria-hidden="true" /></Button>
                    <Button aria-label="Next patient review" onClick={showNext} size="icon" type="button" variant="outline"><ArrowRight aria-hidden="true" /></Button>
                  </div>
                </div>}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-primary/15 bg-gradient-to-br from-card to-primary/5">
              <CardContent className="p-6 sm:p-8">
                <p className="font-medium">{error ? "Patient reviews are temporarily unavailable." : "No patient reviews yet."}</p>
                <p className="mt-2 text-sm text-muted-foreground">{error ?? "Reviews submitted after completed appointments will appear here."}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
