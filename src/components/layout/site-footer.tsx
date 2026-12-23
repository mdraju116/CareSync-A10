import { HeartPulse } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { href: "/doctors", label: "Find specialists" },
  { href: "/departments", label: "Departments" },
  { href: "/about", label: "About CareSync" },
  { href: "/contact", label: "Contact support" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto grid w-full max-w-6xl gap-10 md:grid-cols-[1.3fr_1fr_0.7fr]">
        <div className="space-y-4">
          <Link aria-label="CareSync home" className="inline-flex items-center gap-2 font-semibold" href="/">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <HeartPulse aria-hidden="true" className="size-4" />
            </span>
            CareSync
          </Link>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">
            Thoughtful tools to help people connect with care and make informed next steps.
          </p>
          <p className="max-w-xl text-xs leading-5 text-muted-foreground">
            CareSync and its AI assistant do not provide emergency services, diagnosis, or a substitute
            for advice from a qualified healthcare professional. If you may be experiencing an
            emergency, contact your local emergency service.
          </p>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold">Explore</h2>
          <nav aria-label="Footer navigation" className="flex flex-col items-start gap-3">
            {footerLinks.map((item) => (
              <Link className="text-sm text-muted-foreground hover:text-foreground" href={item.href} key={item.label}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold">Follow CareSync</h2>
          <a
            aria-label="CareSync on X"
            className="inline-grid size-9 place-items-center rounded-full border text-sm font-semibold transition-colors hover:bg-muted"
            href="https://x.com"
            rel="noreferrer"
            target="_blank"
          >
            𝕏
          </a>
        </div>
      </div>
      </div>
      <div className="border-t">
        <div className="px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CareSync. All rights reserved.</span>
          <span>Care decisions belong in conversation with a licensed professional.</span>
        </div>
        </div>
      </div>
    </footer>
  );
}
