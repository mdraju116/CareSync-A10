"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const sampleStories = [
  {
    label: "Finding a specialist",
    quote: "I could compare specialties, clinic locations, and consultation fees before deciding where to start.",
  },
  {
    label: "Planning an appointment",
    quote: "Seeing the available appointment options helped me plan a visit that fit my schedule.",
  },
  {
    label: "Following next steps",
    quote: "Having appointment updates in one place made the process easier to follow.",
  },
];

export function TestimonialCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const story = sampleStories[activeIndex];

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + sampleStories.length) % sampleStories.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % sampleStories.length);
  }

  return (
    <section aria-labelledby="patient-stories-heading" className="px-5 py-14 sm:px-8 lg:px-10 lg:py-20">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">A closer look at the journey</p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="patient-stories-heading">
            Care experiences, step by step
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            These sample stories show how CareSync features can support common care-planning tasks. They are illustrative, not real patient reviews.
          </p>
        </div>

        <Card aria-label="Sample CareSync stories" aria-roledescription="carousel" className="overflow-hidden border-primary/15 bg-gradient-to-br from-card to-primary/5 shadow-md" role="region">
          <CardContent className="p-6 sm:p-8">
            <div aria-label={`Slide ${activeIndex + 1} of ${sampleStories.length}`} aria-live="polite" aria-roledescription="slide" className="min-h-48" role="group">
              <Quote aria-hidden="true" className="mb-5 size-7 text-primary/70" />
              <p className="text-lg font-medium leading-8 tracking-tight sm:text-xl">&ldquo;{story.quote}&rdquo;</p>
              <div className="mt-6 border-t pt-4">
                <p className="font-semibold">Illustrative sample</p>
                <p className="mt-1 text-sm text-muted-foreground">{story.label}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="text-xs text-muted-foreground">Sample content · Not a patient testimonial</p>
              <div className="flex gap-2">
                <Button aria-label="Previous sample story" onClick={showPrevious} size="icon" type="button" variant="outline">
                  <ArrowLeft aria-hidden="true" />
                </Button>
                <Button aria-label="Next sample story" onClick={showNext} size="icon" type="button" variant="outline">
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
