import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function PublicLoading() {
  return (
    <main aria-label="Loading CareSync directory" className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
      <div className="mb-8 space-y-3">
        <LoadingSkeleton className="h-4 w-32" />
        <LoadingSkeleton className="h-9 w-72 max-w-full" />
        <LoadingSkeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div className="space-y-4 rounded-2xl border bg-card p-5" key={item}>
            <LoadingSkeleton className="size-14 rounded-2xl" />
            <LoadingSkeleton className="h-5 w-2/3" />
            <LoadingSkeleton className="h-4 w-1/2" />
            <LoadingSkeleton className="mt-8 h-10 w-full" />
          </div>
        ))}
      </div>
    </main>
  );
}
