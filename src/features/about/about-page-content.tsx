import { ClipboardCheck, HeartPulse, MapPin, ShieldCheck, UsersRound, UserRoundCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const standards = [
  {
    icon: ClipboardCheck,
    title: "Doctor applications are reviewed",
    description: "Doctor applications include registration and qualification details for administrator review before approval.",
  },
  {
    icon: UserRoundCheck,
    title: "Verification is visible",
    description: "Administrators manage approval and verification status so patients can see the status shown on each doctor profile.",
  },
  {
    icon: ShieldCheck,
    title: "Care decisions stay with clinicians",
    description: "CareSync helps with discovery and booking. Diagnosis and treatment advice come from a licensed healthcare professional.",
  },
];

export function AboutPageContent() {
  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">About CareSync</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Make specialist care easier to discover.</h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">CareSync brings specialist discovery, appointment scheduling, and consultation tools together so patients can take a clearer next step in their care.</p>
      </header>

      <section aria-label="Our vision and mission" className="mt-12 grid gap-4 md:grid-cols-2">
        <Card className="border-primary/15 bg-gradient-to-br from-card to-primary/5">
          <CardHeader>
            <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><HeartPulse aria-hidden="true" className="size-5" /></span>
            <CardTitle>Our vision</CardTitle>
            <CardDescription className="text-sm leading-6">A clearer path from finding a specialist to arranging a visit.</CardDescription>
          </CardHeader>
          <CardContent><p className="text-sm leading-6 text-muted-foreground">We want patients to be able to understand their options, compare doctor profiles, and find an appointment that fits their needs.</p></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><UsersRound aria-hidden="true" className="size-5" /></span>
            <CardTitle>Our mission</CardTitle>
            <CardDescription className="text-sm leading-6">Connect patients and specialists through practical care tools.</CardDescription>
          </CardHeader>
          <CardContent><p className="text-sm leading-6 text-muted-foreground">CareSync helps patients explore specialties, fees, practice locations, visit modes, and available slots, then manage their appointments in one place.</p></CardContent>
        </Card>
      </section>

      <section aria-labelledby="care-network-heading" className="mt-14">
        <div className="mb-5"><p className="text-sm font-semibold text-primary">People and places</p><h2 className="mt-2 text-2xl font-semibold tracking-tight" id="care-network-heading">Who you’ll find on CareSync</h2></div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><UserRoundCheck aria-hidden="true" className="size-5" /></span>
              <CardTitle>Healthcare advisory team</CardTitle>
            </CardHeader>
            <CardContent><p className="text-sm leading-6 text-muted-foreground">CareSync does not currently publish a separate medical advisory board. Medical advice and treatment decisions remain with each patient’s healthcare professional; the platform provides discovery, booking, and general information tools.</p></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><MapPin aria-hidden="true" className="size-5" /></span>
              <CardTitle>Partner medical centers</CardTitle>
            </CardHeader>
            <CardContent><p className="text-sm leading-6 text-muted-foreground">Doctor profiles can show their clinic and practice location. CareSync does not currently maintain a separate formal partner-center directory, so clinic details are presented as part of each doctor’s profile.</p></CardContent>
          </Card>
        </div>
      </section>

      <section aria-labelledby="clinical-standards-heading" className="mt-14">
        <div className="mb-5"><p className="text-sm font-semibold text-primary">Trust and care boundaries</p><h2 className="mt-2 text-2xl font-semibold tracking-tight" id="clinical-standards-heading">Core clinical standards</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">The practices CareSync uses to present doctor profiles and support patient access.</p></div>
        <div className="grid gap-4 md:grid-cols-3">{standards.map(({ icon: Icon, title, description }) => <Card key={title}><CardHeader><span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-5" /></span><CardTitle className="text-base">{title}</CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">{description}</p></CardContent></Card>)}</div>
      </section>
    </main>
  );
}
