"use client";

import { ChevronDown, HeartPulse, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AuthActions } from "@/components/layout/auth-actions";
import { useAuth } from "@/providers/auth-provider";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find specialists" },
  { href: "/departments", label: "Departments" },
  { href: "/ai-assistant", label: "AI health assistant" },
];

const resourceNavigation = [
  { href: "/#how-it-works", label: "How CareSync works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/reviews", label: "Reviews" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const resourcesMenuRef = useRef<HTMLDivElement>(null);
  const resourcesTriggerRef = useRef<HTMLButtonElement>(null);
  const [resourcesOpen, setResourcesOpen] = useState(false);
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
      if (event.target instanceof Node && !resourcesMenuRef.current?.contains(event.target)) {
        setResourcesOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && resourcesMenuRef.current?.dataset.open === "true") {
        setResourcesOpen(false);
        resourcesTriggerRef.current?.focus();
      }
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

  function navigationLink(item: { href: string; label: string }, mobile = false) {
    const active = isActive(item.href);
    return <Link
      aria-current={active ? "page" : undefined}
      className={mobile
        ? `rounded-lg px-3 py-2 text-sm font-medium ${active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`
        : `relative py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-[1.125rem] after:h-0.5 after:rounded-full after:bg-primary after:transition-transform ${active ? "text-foreground after:scale-x-100" : "text-muted-foreground after:scale-x-0 hover:text-foreground"}`}
      href={item.href}
      key={item.label}
      onClick={mobile ? () => { if (mobileMenuRef.current) mobileMenuRef.current.open = false; } : undefined}
    >{item.label}</Link>;
  }

  function resourceLinks(mobile = false) {
    return resourceNavigation.map((item) => <Link
      aria-current={isActive(item.href) ? "page" : undefined}
      className={mobile
        ? `rounded-lg px-3 py-2 text-sm font-medium ${isActive(item.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`
        : `block rounded-lg px-3 py-2 text-sm font-medium ${isActive(item.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}
      href={item.href}
      key={item.label}
      onClick={() => { setResourcesOpen(false); if (mobileMenuRef.current) mobileMenuRef.current.open = false; }}
    >{item.label}</Link>);
  }

  const resourcesActive = resourceNavigation.some((item) => isActive(item.href));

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
          {visibleNavigation.slice(0, 3).map((item) => navigationLink(item))}
          <div className="relative" data-open={resourcesOpen} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setResourcesOpen(false); }} onMouseEnter={() => setResourcesOpen(true)} onMouseLeave={() => { if (!resourcesMenuRef.current?.contains(document.activeElement)) setResourcesOpen(false); }} ref={resourcesMenuRef}>
            <button aria-controls="header-resources-menu" aria-expanded={resourcesOpen} className={`relative flex items-center gap-1 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-[1.125rem] after:h-0.5 after:rounded-full after:bg-primary after:transition-transform ${resourcesActive ? "text-foreground after:scale-x-100" : "text-muted-foreground after:scale-x-0 hover:text-foreground"}`} onClick={(event) => { if (event.detail === 0) setResourcesOpen((open) => !open); else setResourcesOpen(true); }} ref={resourcesTriggerRef} type="button">
              How it works <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${resourcesOpen ? "rotate-180" : ""}`} />
            </button>
            <div className="absolute left-0 top-full z-50 min-w-48 pt-2" hidden={!resourcesOpen}><div className="rounded-xl border bg-card p-2 text-card-foreground shadow-lg" id="header-resources-menu">{resourceLinks()}</div></div>
          </div>
          {visibleNavigation.slice(3).map((item) => navigationLink(item))}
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
              {visibleNavigation.slice(0, 3).map((item) => navigationLink(item, true))}
              <details className="group rounded-lg">
                <summary className={`flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-sm font-medium marker:hidden [&::-webkit-details-marker]:hidden ${resourcesActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"}`}>
                  How it works <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                </summary>
                <div className="ml-3 mt-1 flex flex-col border-l pl-2">{resourceLinks(true)}</div>
              </details>
              {visibleNavigation.slice(3).map((item) => navigationLink(item, true))}
              <div className="mt-1 border-t p-2 pb-1"><AuthActions mobile /></div>
            </nav>
          </details>
        </div>
      </div>
      </div>
    </header>
  );
}
