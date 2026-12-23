"use client";

import { useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { requestAuth } from "@/lib/auth-client";
import { useAuth } from "@/providers/auth-provider";

type BookedAppointment = { _id: string };

export function SlotBookingButton({ slotId, doctorId }: { slotId: string; doctorId: string }) {
  const { status, user } = useAuth();
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);
  const next = new URLSearchParams({ next: `/doctors/${doctorId}?slotId=${slotId}` });

  if (status === "loading") {
    return <Button className="mt-5 w-full" disabled type="button">Checking your session…</Button>;
  }

  if (status !== "authenticated") {
    return <Link className={buttonVariants({ className: "mt-5 w-full" })} href={`/login?${next.toString()}`}>Sign in to book</Link>;
  }

  if (user?.role !== "User") {
    return <Button className="mt-5 w-full" disabled type="button">Patient account required</Button>;
  }

  async function bookSlot() {
    setBooking(true);
    setMessage(null);
    const result = await requestAuth<BookedAppointment>("appointments", {
      method: "POST",
      body: JSON.stringify({ slotId }),
    });
    setMessage(result.success
      ? { text: "Appointment booked. View it in your patient dashboard.", success: true }
      : { text: result.message, success: false });
    setBooking(false);
  }

  return (
    <div>
      <Button className="mt-5 w-full" disabled={booking || message?.success} onClick={() => void bookSlot()} type="button">
        {booking && <LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />}
        {message?.success ? "Appointment booked" : booking ? "Booking appointment…" : "Book appointment"}
      </Button>
      {message && <p className={`mt-2 text-sm ${message.success ? "text-primary" : "text-destructive"}`} role={message.success ? "status" : "alert"}>{message.text}</p>}
      {message?.success && <Link className="mt-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/dashboard/patient">Go to dashboard</Link>}
    </div>
  );
}
