import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/contact-form";

export const metadata: Metadata = { title: "Contact CareSync", description: "Contact CareSync support with a question or request." };

export default function ContactPage() {
  return <main className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:px-10"><p className="text-sm font-semibold text-primary">Contact</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">How can we help?</h1><p className="mt-3 max-w-2xl text-muted-foreground">Send a support request and keep the reference number for your records.</p><div className="mt-8 max-w-3xl"><ContactForm /></div></main>;
}
