"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { requestAuth } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn, formatDoctorName } from "@/lib/utils";

type Message = { role: "user" | "model"; content: string };
type AssistantResult = { answer: string; disclaimer: string; suggestions: { departments: { name: string; slug: string }[]; doctors: { id: string; name: string; specialty: string; department: string | null; city: string }[] } };

export function AssistantChat() {
  const { status, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [disclaimer, setDisclaimer] = useState("CareSync AI provides general health information only. It cannot diagnose conditions or replace a licensed clinician. For severe, sudden, or life-threatening symptoms, contact local emergency services now.");
  const [suggestions, setSuggestions] = useState<AssistantResult["suggestions"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const content = input.trim();
    if (!content || loading) return;
    const userMessage: Message = { role: "user", content };
    const next = [...messages, userMessage].slice(-12);
    setMessages(next); setInput(""); setError(null); setLoading(true);
    const result = await requestAuth<AssistantResult>("ai/chat", { method: "POST", body: JSON.stringify({ messages: next }) }, true, 65_000);
    if (result.success) { const modelMessage: Message = { role: "model", content: result.data.answer }; setMessages([...next, modelMessage].slice(-12)); setDisclaimer(result.data.disclaimer); setSuggestions(result.data.suggestions); }
    else { setMessages(next); setError(result.message); }
    setLoading(false);
  }

  if (status === "loading") return <Card><CardContent className="p-6"><p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking your account…</p></CardContent></Card>;
  if (status !== "authenticated" || user?.role !== "User") return <Card><CardHeader><CardTitle>Patient access required</CardTitle><CardDescription>Sign in with a patient account to use the health assistant.</CardDescription></CardHeader><CardContent><Link href="/login?next=%2Fai-assistant" className={buttonVariants()}>Sign in</Link></CardContent></Card>;

  return <div className="grid gap-5 lg:grid-cols-[1fr_18rem]"><Card className="min-w-0"><CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="size-5 text-primary" />CareSync health assistant</CardTitle><CardDescription>Ask for general information or help finding a relevant specialist.</CardDescription></CardHeader><CardContent><div aria-live="polite" className="mb-4 max-h-[28rem] min-h-48 space-y-3 overflow-y-auto rounded-xl border bg-muted/20 p-4">{messages.length ? messages.map((message, index) => <div key={`${index}-${message.role}`} className={`max-w-[90%] rounded-xl p-3 text-sm ${message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"}`}><p className="mb-1 text-xs font-semibold opacity-70">{message.role === "user" ? "You" : "CareSync assistant"}</p><p className="whitespace-pre-wrap">{message.content}</p></div>) : <p className="py-12 text-center text-sm text-muted-foreground">Try asking about a department or how to find a specialist.</p>}{loading && <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Preparing a response…</p>}</div><form onSubmit={(event) => void send(event)} className="flex gap-2"><Input aria-label="Message for the health assistant" maxLength={2000} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask a general health question…" /><Button aria-label="Send message" disabled={loading || !input.trim()}><Send className="size-4" /></Button></form>{error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}</CardContent></Card><aside className="space-y-4"><Card><CardHeader><CardTitle className="text-base">Health safety</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">{disclaimer}</p></CardContent></Card>{suggestions && <Card><CardHeader><CardTitle className="text-base">Directory suggestions</CardTitle></CardHeader><CardContent className="space-y-4">{suggestions.departments.length > 0 && <div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Departments</p><div className="flex flex-wrap gap-2">{suggestions.departments.map((department) => <Link key={department.slug} href={`/doctors?q=${encodeURIComponent(department.name)}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>{department.name}</Link>)}</div></div>}{suggestions.doctors.map((doctor) => <Link key={doctor.id} href={`/doctors/${doctor.id}`} className="block rounded-lg border p-3 hover:bg-muted"><p className="text-sm font-medium">{formatDoctorName(doctor.name)}</p><p className="mt-1 text-xs text-muted-foreground">{doctor.specialty}{doctor.city ? ` · ${doctor.city}` : ""}</p></Link>)}{!suggestions.departments.length && !suggestions.doctors.length && <p className="text-sm text-muted-foreground">No matching specialists were found.</p>}</CardContent></Card>}</aside></div>;
}
