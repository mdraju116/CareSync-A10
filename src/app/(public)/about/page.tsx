import type { Metadata } from "next";
import { HeartPulse, ShieldCheck, UsersRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "About CareSync", description: "Learn how CareSync helps patients connect with verified specialists." };

const values = [
  { icon: UsersRound, title: "Patient focused", description: "Keep specialist discovery, appointment details and care conversations easy to reach." },
  { icon: ShieldCheck, title: "Clear credentials", description: "Doctor profiles include their submitted qualifications and registration details." },
  { icon: HeartPulse, title: "Connected care", description: "Bring patients and specialists together with online and in-person visit options." },
];

export default function AboutPage() {
  return <main className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:px-10"><p className="text-sm font-semibold text-primary">About CareSync</p><h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">Make the next step in care easier to find.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">CareSync brings specialist discovery, appointment scheduling and consultation tools into one place, so patients and clinicians can stay focused on care.</p><div className="mt-12 grid gap-4 md:grid-cols-3">{values.map(({ icon: Icon, title, description }) => <Card key={title}><CardHeader><span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-5" /></span><CardTitle>{title}</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">{description}</p></CardContent></Card>)}</div></main>;
}
