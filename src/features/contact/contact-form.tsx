"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { requestAuth } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ContactForm() {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [subject, setSubject] = useState(""); const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const [ticket, setTicket] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null); setTicket(null);
    const result = await requestAuth<{ ticketId: string; status: string; createdAt: string }>("contact", { method: "POST", body: JSON.stringify({ name, email, subject, message }) });
    if (result.success) { setTicket(result.data.ticketId); setSubject(""); setMessage(""); }
    else setError(result.message);
    setBusy(false);
  }
  return <Card><CardHeader><CardTitle>Send a support request</CardTitle><CardDescription>Share your question and the CareSync team will review it.</CardDescription></CardHeader><CardContent><form onSubmit={(event) => void submit(event)} className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 text-sm font-medium">Name<Input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label><label className="grid gap-1.5 text-sm font-medium">Email<Input required type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label><label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Subject<Input required minLength={3} maxLength={150} value={subject} onChange={(event) => setSubject(event.target.value)} /></label><label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Message<textarea required minLength={10} maxLength={5000} value={message} onChange={(event) => setMessage(event.target.value)} className="min-h-36 rounded-lg border border-input bg-background p-3 text-sm" /></label><div className="sm:col-span-2"><Button disabled={busy} className="gap-2">{busy ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}{busy ? "Sending…" : "Submit request"}</Button></div></form>{error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}{ticket && <p role="status" className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">Request submitted. Reference: {ticket}</p>}</CardContent></Card>;
}
