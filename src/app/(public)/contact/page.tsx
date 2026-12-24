import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactForm } from "@/features/contact/contact-form";

export const metadata: Metadata = { title: "Contact CareSync", description: "Contact CareSync support with a question or request." };

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:px-10">
      <p className="text-sm font-semibold text-primary">Contact</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">How can we help?</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Send a support request and keep the reference number for your records.</p>
      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Helpful helplines</CardTitle>
            <CardDescription>Official services in Bangladesh. Tap a number to call.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Helpline title="Shastho Batayon (Health Portal)" number="16263" description="Medical advice and ambulance information." />
            <Helpline title="Government Information and Services" number="333" description="Government information and help with social issues." />
            <Helpline title="National Emergency Service" number="999" description="Free, 24-hour police, fire service, and ambulance support." urgent />
          </CardContent>
        </Card>
        <ContactForm />
      </div>
    </main>
  );
}

function Helpline({ title, number, description, urgent = false }: { title: string; number: string; description: string; urgent?: boolean }) {
  return (
    <div className="rounded-xl border border-border/70 bg-background/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${urgent ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
          {urgent ? "Emergency" : "Helpline"}
        </span>
      </div>
      <a href={`tel:${number}`} className="mt-3 inline-flex items-center gap-2 font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Phone aria-hidden="true" className="size-4" />{number}
      </a>
    </div>
  );
}
