"use client";

import { HeartPulse, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AuthActions } from "@/components/layout/auth-actions";
import { useAuth } from "@/providers/auth-provider";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find specialists" },
  { href: "/departments", label: "Departments" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/ai-assistant", label: "AI health assistant" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const visibleNavigation = user?.role === "User"
    ? [...navigation, { href: "/dashboard/patient", label: "My Dashboard" }]
    : user?.role === "Operator"
      ? [...navigation, { href: "/dashboard/operator", label: "My Dashboard" }]
      : user?.role === "Admin"
        ? [...navigation, { href: "/dashboard/admin", label: "Admin Dashboard" }]
    : navigation;

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !mobileMenuRef.current?.contains(event.target)) {
        if (mobileMenuRef.current) mobileMenuRef.current.open = false;
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileMenuRef.current?.open) {
        mobileMenuRef.current.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function isActive(href: string) {
    if (href === "/#how-it-works") return false;
    const route = href.split("#")[0];
    if (route === "/") return pathname === "/";
    return pathname === route || pathname.startsWith(`${route}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-xl">
      <div className="px-5 sm:px-8 lg:px-12">
      <div className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between gap-4">
        <Link aria-label="CareSync home" className="flex shrink-0 items-center gap-2.5" href="/">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse aria-hidden="true" className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">CareSync</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          {visibleNavigation.map((item) => {
            const active = isActive(item.href);
            return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-[1.125rem] after:h-0.5 after:rounded-full after:bg-primary after:transition-transform ${active ? "text-foreground after:scale-x-100" : "text-muted-foreground after:scale-x-0 hover:text-foreground"}`}
              href={item.href}
              key={item.label}
            >
              {item.label}
            </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <AuthActions />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <details className="group relative" ref={mobileMenuRef}>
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
              {visibleNavigation.map((item) => {
                const active = isActive(item.href);
                return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}
                  href={item.href}
                  key={item.label}
                >
                  {item.label}
                </Link>
                );
              })}
              <div className="mt-1 border-t p-2 pb-1"><AuthActions mobile /></div>
            </nav>
          </details>
        </div>
      </div>
      </div>
    </header>
  );
}
