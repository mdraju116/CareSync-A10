import { Search } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DoctorCard } from "@/features/doctors/doctor-card";
import { getApiData } from "@/lib/api-client";
import type { ApiResult } from "@/types/api";
import type { DepartmentSummary, DoctorSearchResponse } from "@/types/directory";

type SearchParams = Record<string, string | string[] | undefined>;

const doctorPageSize = 9;
const objectIdPattern = /^[a-f\d]{24}$/i;
const sortFields = ["createdAt", "fee", "name"] as const;
const sortOrders = ["asc", "desc"] as const;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function validFee(value: string): boolean {
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) && Number.isFinite(Number(value));
}

function createPageHref(search: URLSearchParams, page: number): string {
  const nextSearch = new URLSearchParams(search);
  nextSearch.set("page", String(page));
  return `/doctors?${nextSearch.toString()}`;
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const q = firstValue(raw.q).trim();
  const departmentId = firstValue(raw.departmentId).trim();
  const minFee = firstValue(raw.minFee).trim();
  const maxFee = firstValue(raw.maxFee).trim();
  const location = firstValue(raw.location).trim();
  const requestedPage = firstValue(raw.page).trim();
  const sortByRaw = firstValue(raw.sortBy);
  const sortOrderRaw = firstValue(raw.sortOrder);
  const sortBy = sortFields.includes(sortByRaw as (typeof sortFields)[number]) ? sortByRaw : "createdAt";
  const sortOrder = sortOrders.includes(sortOrderRaw as (typeof sortOrders)[number]) ? sortOrderRaw : "desc";
  const page = /^\d+$/.test(requestedPage) && Number(requestedPage) > 0 ? Number(requestedPage) : 1;

  let queryError = "";
  if (q.length > 100) queryError = "Search text must be 100 characters or fewer.";
  else if (location.length > 100) queryError = "Location must be 100 characters or fewer.";
  else if (departmentId && !objectIdPattern.test(departmentId)) queryError = "Choose a valid department.";
  else if (minFee && !validFee(minFee)) queryError = "Enter a valid minimum consultation fee.";
  else if (maxFee && !validFee(maxFee)) queryError = "Enter a valid maximum consultation fee.";
  else if (minFee && maxFee && Number(minFee) > Number(maxFee)) queryError = "Minimum fee cannot exceed maximum fee.";

  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (departmentId && !queryError) search.set("departmentId", departmentId);
  if (minFee) search.set("minFee", minFee);
  if (maxFee) search.set("maxFee", maxFee);
  if (location) search.set("location", location);
  search.set("sortBy", sortBy);
  search.set("sortOrder", sortOrder);
  search.set("page", String(page));
  search.set("limit", String(doctorPageSize));

  const doctorRequest: Promise<ApiResult<DoctorSearchResponse>> = queryError
    ? Promise.resolve({ success: false, message: queryError })
    : getApiData<DoctorSearchResponse>(`doctors?${search.toString()}`);
  const [doctorResult, departmentResult] = await Promise.all([
    doctorRequest,
    getApiData<DepartmentSummary[]>("departments"),
  ]);

  const pageSearch = new URLSearchParams(search);
  pageSearch.delete("limit");

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <header className="mb-8">
        <Badge variant="success">Approved specialists</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Find a doctor</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Search approved specialist profiles and compare departments, locations, consultation fees, and appointment options.
        </p>
      </header>

      <form action="/doctors" className="mb-8 grid gap-4 rounded-2xl border bg-card p-4 sm:p-5 lg:grid-cols-3" method="get">
        <label className="space-y-2 text-sm font-medium lg:col-span-2" htmlFor="doctor-query">
          <span>Doctor or specialty</span>
          <span className="relative block">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" id="doctor-query" maxLength={100} name="q" placeholder="Search by doctor or specialty" defaultValue={q} />
          </span>
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="doctor-location">
          <span>City or location</span>
          <Input id="doctor-location" maxLength={100} name="location" placeholder="e.g. Dhaka" defaultValue={location} />
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="doctor-department">
          <span>Department</span>
          <select className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40" defaultValue={departmentId} id="doctor-department" name="departmentId">
            <option value="">All departments</option>
            {departmentResult.success && departmentResult.data.map((department) => (
              <option key={department._id} value={department._id}>{department.name}</option>
            ))}
          </select>
          {!departmentResult.success && <span className="block text-xs text-muted-foreground">Department filters are temporarily unavailable.</span>}
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="minimum-fee">
          <span>Minimum fee (BDT)</span>
          <Input id="minimum-fee" min="0" name="minFee" placeholder="Any" step="any" type="number" defaultValue={minFee} />
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="maximum-fee">
          <span>Maximum fee (BDT)</span>
          <Input id="maximum-fee" min="0" name="maxFee" placeholder="Any" step="any" type="number" defaultValue={maxFee} />
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="doctor-sort">
          <span>Sort by</span>
          <select className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40" defaultValue={sortBy} id="doctor-sort" name="sortBy">
            <option value="createdAt">Recently added</option>
            <option value="fee">Consultation fee</option>
            <option value="name">Doctor name</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="doctor-sort-order">
          <span>Order</span>
          <select className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40" defaultValue={sortOrder} id="doctor-sort-order" name="sortOrder">
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <div className="flex items-end gap-3 lg:col-span-3">
          <Button className="gap-2" type="submit"><Search aria-hidden="true" className="size-4" /> Search doctors</Button>
          <Link className={buttonVariants({ variant: "outline" })} href="/doctors">Clear filters</Link>
        </div>
      </form>

      {!doctorResult.success ? (
        <EmptyState
          action={<Link className={buttonVariants({ variant: "outline" })} href="/doctors">Try again</Link>}
          description={doctorResult.message}
          title={queryError ? "Check your search filters" : "Doctors are temporarily unavailable"}
        />
      ) : doctorResult.data.doctors.length === 0 ? (
        <EmptyState
          action={<Link className={buttonVariants({ variant: "outline" })} href="/doctors">Clear filters</Link>}
          description="Try another specialty, department, location, or fee range."
          title="No doctors match these filters"
        />
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{doctorResult.data.pagination.total}</span> approved specialist{doctorResult.data.pagination.total === 1 ? "" : "s"} found
            </p>
            {departmentResult.success && departmentId && (
              <p className="text-sm text-muted-foreground">
                Department: <span className="font-medium text-foreground">{departmentResult.data.find((department) => department._id === departmentId)?.name ?? "Selected"}</span>
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctorResult.data.doctors.map((doctor) => <DoctorCard doctor={doctor} key={doctor._id} />)}
          </div>
          {doctorResult.data.pagination.totalPages > 1 && (
            <nav aria-label="Doctor search pages" className="mt-8 flex items-center justify-center gap-4">
              {doctorResult.data.pagination.hasPreviousPage ? (
                <Link className={buttonVariants({ variant: "outline" })} href={createPageHref(pageSearch, page - 1)}>Previous</Link>
              ) : (
                <span aria-disabled="true" className={buttonVariants({ className: "pointer-events-none opacity-50", variant: "outline" })}>Previous</span>
              )}
              <p aria-live="polite" className="text-sm text-muted-foreground">
                Page {doctorResult.data.pagination.page} of {doctorResult.data.pagination.totalPages}
              </p>
              {doctorResult.data.pagination.hasNextPage ? (
                <Link className={buttonVariants({ variant: "outline" })} href={createPageHref(pageSearch, page + 1)}>Next</Link>
              ) : (
                <span aria-disabled="true" className={buttonVariants({ className: "pointer-events-none opacity-50", variant: "outline" })}>Next</span>
              )}
            </nav>
          )}
        </>
      )}
    </main>
  );
}
