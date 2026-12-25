import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const status = firstValue(params.status);
  const appointmentId = firstValue(params.appointmentId);
  const paid = status === "success";
  const cancelled = status === "cancelled";
  const failed = !paid && !cancelled;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-16 sm:px-8">
      <section className="w-full rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-10">
        <Badge variant={paid ? "success" : cancelled ? "outline" : "destructive"}>{paid ? "Payment verified" : cancelled ? "Payment cancelled" : "Payment failed"}</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">{paid ? "Your appointment is confirmed" : cancelled ? "You cancelled the payment" : "Payment failed"}</h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          {paid
            ? "SSLCommerz verified the transaction and your appointment is now confirmed. You can review its details in your patient dashboard."
            : failed
              ? "SSLCommerz could not complete the transaction. Your appointment was not confirmed. Review Payment history for the failed attempt, then try booking again."
              : "The appointment is not confirmed. Check your payment history and appointment status before trying to book again."}
        </p>
        {appointmentId && <p className="mt-4 break-all text-xs text-muted-foreground">Booking reference: {appointmentId}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className={buttonVariants()} href="/dashboard/patient/appointments">View appointments</Link>
          <Link className={buttonVariants({ variant: "outline" })} href="/dashboard/patient">Patient dashboard</Link>
        </div>
      </section>
    </main>
  );
}
