"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReviewCard } from "@/features/reviews/review-card";
import type { PublicReview } from "@/types/reviews";

export function TestimonialCarousel({ reviews, error }: { reviews: PublicReview[]; error?: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeReview = reviews[activeIndex];

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + reviews.length) % reviews.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % reviews.length);
  }

  return (
    <section aria-labelledby="patient-reviews-heading" className="px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">Feedback after completed visits</p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="patient-reviews-heading">Patient reviews</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Reviews come from patients who completed an appointment with a CareSync specialist.</p>
          <Link className={buttonVariants({ className: "mt-5", variant: "outline" })} href="/reviews">See all reviews</Link>
        </div>

        {activeReview ? (
          <Card aria-label="Patient reviews" aria-roledescription="carousel" className="overflow-hidden border-primary/15 bg-gradient-to-br from-card to-primary/5 shadow-md" role="region">
            <CardContent className="p-5 sm:p-7">
              <div aria-label={`Review ${activeIndex + 1} of ${reviews.length}`} aria-live="polite" aria-roledescription="slide" role="group">
                <ReviewCard review={activeReview} />
              </div>
              {reviews.length > 1 && <div className="mt-5 flex items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">Review {activeIndex + 1} of {reviews.length}</p>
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
    </section>
  );
}
