import { HeartPulse, Menu } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find specialists" },
  { href: "/departments", label: "Departments" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/ai-assistant", label: "AI health assistant" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <Link aria-label="CareSync home" className="flex shrink-0 items-center gap-2.5" href="/">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse aria-hidden="true" className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CareSync</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          {navigation.map((item) => (
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              href={item.href}
              key={item.label}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Link className={buttonVariants({ variant: "ghost" })} href="/login">
            Log in
          </Link>
          <Link className={buttonVariants()} href="/register">
            Create account
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <details className="group relative">
            <summary
              aria-label="Open navigation menu"
              className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border bg-background text-foreground marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" className="size-4" />
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-12 flex w-64 flex-col gap-1 rounded-xl border bg-card p-2 text-card-foreground shadow-lg"
            >
              {navigation.map((item) => (
                <Link
                  className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                  href={item.href}
                  key={item.label}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-1 grid grid-cols-2 gap-2 border-t p-2 pb-1">
                <Link className={buttonVariants({ size: "sm", variant: "outline" })} href="/login">
                  Log in
                </Link>
                <Link className={buttonVariants({ size: "sm" })} href="/register">
                  Join CareSync
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
