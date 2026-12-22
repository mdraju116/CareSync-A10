import { cn } from "@/lib/utils";

function LoadingSkeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-muted", className)} />;
}

export { LoadingSkeleton };
