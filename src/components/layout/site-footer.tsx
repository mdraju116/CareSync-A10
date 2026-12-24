import { HeartPulse, MapPin } from "lucide-react";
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
          <div aria-label="Social platforms" className="mb-3 flex items-center gap-2">
            <SocialIcon label="Facebook"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" /></SocialIcon>
            <SocialIcon label="LinkedIn"><path d="M6.5 8.4a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8ZM4.8 10h3.4v10H4.8zM10.3 10h3.2v1.4h.1a3.5 3.5 0 0 1 3.2-1.7c3.4 0 4 2.2 4 5V20h-3.4v-4.7c0-1.1 0-2.5-1.6-2.5s-1.9 1.2-1.9 2.4V20h-3.4z" /></SocialIcon>
            <SocialIcon label="Instagram"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.8" cy="6.4" r=".8" fill="currentColor" stroke="none" /></SocialIcon>
            <SocialIcon label="X"><path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.8 6.6 21H3.4l7.3-8.4L3 3h6.5l4.4 5.8L18.9 3Zm-1.1 16h1.7L8.5 4.9H6.7L17.8 19Z" /></SocialIcon>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />All Bangladesh</p>
        </div>
      </div>
      </div>
      <div className="border-t">
        <div className="px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Â© {new Date().getFullYear()} CareSync. All rights reserved.</span>
          <span>Care decisions belong in conversation with a licensed professional.</span>
        </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span aria-label={label} className="grid size-9 place-items-center rounded-full border text-muted-foreground" role="img" title={label}>
      <svg aria-hidden="true" className="size-4" fill={label === "Instagram" ? "none" : "currentColor"} stroke={label === "Instagram" ? "currentColor" : "none"} strokeWidth="1.8" viewBox="0 0 24 24">{children}</svg>
    </span>
  );
}
