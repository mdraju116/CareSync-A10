"use client";

import { useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { requestAuth } from "@/lib/auth-client";
import { useAuth } from "@/providers/auth-provider";

type BookedAppointment = { _id: string };
type PaymentSession = { gatewayUrl: string };

export function SlotBookingButton({ slotId, doctorId }: { slotId: string; doctorId: string }) {
  const { status, user } = useAuth();
  const [booking, setBooking] = useState(false);
  const [pendingAppointmentId, setPendingAppointmentId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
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

    let appointmentId = pendingAppointmentId;
    if (!appointmentId) {
      const bookingResult = await requestAuth<BookedAppointment>("appointments", {
        method: "POST",
        body: JSON.stringify({ slotId }),
      });

      if (!bookingResult.success) {
        setMessage(bookingResult.message);
        setBooking(false);
        return;
      }

      appointmentId = bookingResult.data._id;
      setPendingAppointmentId(appointmentId);
    }

    const paymentResult = await requestAuth<PaymentSession>("payments/initiate", {
      method: "POST",
      body: JSON.stringify({ appointmentId, clientOrigin: window.location.origin }),
    });

    if (!paymentResult.success) {
      setMessage(`Your appointment is pending payment. ${paymentResult.message}`);
      setBooking(false);
      return;
    }

    window.location.assign(paymentResult.data.gatewayUrl);
  }

  return (
    <div>
      <Button className="mt-5 w-full" disabled={booking} onClick={() => void bookSlot()} type="button">
        {booking && <LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />}
        {booking ? "Preparing secure payment…" : pendingAppointmentId ? "Continue to payment" : "Pay and Book"}
      </Button>
      {message && <p className="mt-2 text-sm text-destructive" role="alert">{message}</p>}
      {pendingAppointmentId && <p className="mt-2 text-xs text-muted-foreground">Your appointment is confirmed only after SSLCommerz verifies the payment.</p>}
      {pendingAppointmentId && <Link className="mt-2 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/dashboard/patient/appointments">View appointment status</Link>}
    </div>
  );
}
