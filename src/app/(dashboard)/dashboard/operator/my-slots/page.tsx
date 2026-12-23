import { OperatorSchedule } from "@/features/slots/operator-schedule";

export default function OperatorSlotsPage() {
  return <div className="space-y-6"><div><p className="text-sm text-muted-foreground">Doctor workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">My Slots</h1></div><OperatorSchedule /></div>;
}
