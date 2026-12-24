import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { ReviewCard } from "@/features/reviews/review-card";
import { getApiData } from "@/lib/api-client";
import type { PublicReviewList } from "@/types/reviews";

export const metadata: Metadata = {
  title: "Patient reviews",
  description: "Read reviews patients submitted after completed CareSync appointments.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function pageHref(page: number): string {
  return `/reviews?page=${page}`;
}

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const pageValue = firstValue(params.page);
  const page = /^\d+$/.test(pageValue) && Number(pageValue) > 0 ? Number(pageValue) : 1;
  const result = await getApiData<PublicReviewList>(`reviews?page=${page}&limit=12`);

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <header className="mb-8">
        <p className="text-sm font-semibold text-primary">CareSync patient feedback</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Patient reviews</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Reviews submitted after completed appointments with CareSync specialists.</p>
      </header>
      {!result.success ? (
        <EmptyState title="Reviews are temporarily unavailable" description={result.message} />
      ) : result.data.reviews.length === 0 ? (
        <EmptyState title="No patient reviews yet" description="Reviews from completed appointments will appear here when patients share them." />
      ) : (
        <>
          <p className="mb-5 text-sm text-muted-foreground">{result.data.pagination.total.toLocaleString()} patient review{result.data.pagination.total === 1 ? "" : "s"}</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.data.reviews.map((review) => <ReviewCard key={review._id} review={review} />)}
          </div>
          {result.data.pagination.totalPages > 1 && <nav aria-label="Review pages" className="mt-8 flex items-center justify-center gap-4">
            {result.data.pagination.hasPreviousPage ? <Link className={buttonVariants({ variant: "outline" })} href={pageHref(page - 1)}>Previous</Link> : <span aria-disabled="true" className={buttonVariants({ className: "pointer-events-none opacity-50", variant: "outline" })}>Previous</span>}
            <p aria-live="polite" className="text-sm text-muted-foreground">Page {result.data.pagination.page} of {result.data.pagination.totalPages}</p>
            {result.data.pagination.hasNextPage ? <Link className={buttonVariants({ variant: "outline" })} href={pageHref(page + 1)}>Next</Link> : <span aria-disabled="true" className={buttonVariants({ className: "pointer-events-none opacity-50", variant: "outline" })}>Next</span>}
          </nav>}
        </>
      )}
    </main>
  );
}
