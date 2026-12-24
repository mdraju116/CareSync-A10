import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Stethoscope, UserRound } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiData } from "@/lib/api-client";
import type { DepartmentSummary } from "@/types/directory";

export const metadata: Metadata = { title: "Care departments", description: "Explore CareSync departments and find verified specialists." };

export default async function DepartmentsPage() {
  const result = await getApiData<DepartmentSummary[]>("departments");
  return <main className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10"><header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Care directory</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Explore departments</h1><p className="mt-3 max-w-2xl text-muted-foreground">Browse specialties and find a verified doctor who can help with your next step.</p></div>{result.success && <Badge className="mb-3 shrink-0 self-end" variant="success">{result.data.length} available {result.data.length === 1 ? "department" : "departments"}</Badge>}</header>{!result.success ? <div className="mt-8"><EmptyState description={result.message} title="Departments are temporarily unavailable" /></div> : result.data.length ? <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.data.map((department) => <Card key={department._id} className="flex flex-col"><CardHeader><div className="mb-2 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Stethoscope aria-hidden="true" className="size-5" /></span><Badge className="gap-1 border-primary/15 bg-primary/5 text-primary" variant="outline"><UserRound aria-hidden="true" className="size-3.5" />{department.doctorCount ?? 0}</Badge></div><CardTitle>{department.name}</CardTitle></CardHeader><CardContent className="flex flex-1 flex-col"><p className="mb-5 flex-1 text-sm leading-6 text-muted-foreground">{department.description || `Explore verified ${department.name.toLowerCase()} specialists and their available appointments.`}</p><Link className={buttonVariants({ variant: "outline", className: "w-fit gap-2" })} href={`/doctors?departmentId=${encodeURIComponent(department._id)}`}>View specialists<ArrowRight aria-hidden="true" className="size-4" /></Link></CardContent></Card>)}</div> : <div className="mt-8"><EmptyState description="The care directory has no active departments yet." title="No departments available" /></div>}</main>;
}
