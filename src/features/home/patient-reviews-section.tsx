import { getApiData } from "@/lib/api-client";
import type { PublicReviewList } from "@/types/reviews";
import { TestimonialCarousel } from "@/features/home/testimonial-carousel";

export async function PatientReviewsSection() {
  const result = await getApiData<PublicReviewList>("reviews?page=1&limit=6");

  return (
    <TestimonialCarousel
      error={result.success ? undefined : result.message}
      metrics={result.success ? result.data.summary : undefined}
      reviews={result.success ? result.data.reviews : []}
    />
  );
}
