import type { Metadata } from "next";
import { AssistantChat } from "@/features/ai-assistant/assistant-chat";

export const metadata: Metadata = { title: "AI health assistant", description: "Get general health information and find relevant CareSync specialists." };

export default function AssistantPage() {
  return <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10"><p className="text-sm font-semibold text-primary">CareSync assistant</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">General health information</h1><p className="mt-3 mb-7 max-w-2xl text-muted-foreground">Use this assistant for general information and directory guidance. It does not diagnose or replace a clinician.</p><AssistantChat /></main>;
}
