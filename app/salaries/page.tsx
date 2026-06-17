import type { Metadata } from "next";
import type { Currency } from "@prisma/client";
import Link from "next/link";
import { CurrencyToggle } from "@/components/features/currency-toggle";
import { Pagination } from "@/components/features/pagination";
import { SalaryFilters } from "@/components/features/salary-filters";
import { SalaryTable } from "@/components/features/salary-table";
import { Stat } from "@/components/ui/stat";
import { average, convertAmount, formatCompactMoney } from "@/lib/format";
import { safeQuery } from "@/lib/insights";
import { prisma } from "@/lib/prisma";
import { buildSalaryWhere, getSalaryResults } from "@/lib/salary-query";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Salaries",
  description: "Browse salary compensation records by company, role, level, location, and currency.",
  alternates: { canonical: "/salaries" },
  openGraph: {
    title: "Salary Intelligence | TalentDash",
    description: "Explore compensation data across companies, roles, and locations.",
    url: "/salaries"
  }
};

export default async function SalariesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const displayCurrency = ((params.displayCurrency as Currency) || "INR") as Currency;
  const results = await getSalaryResults(params);
  const where = buildSalaryWhere(params);
  const summaryRecords = await safeQuery(
    () =>
      prisma.salary.findMany({
        where,
        include: { company: true }
      }),
    []
  );
  const totals = summaryRecords.map((salary) => convertAmount(salary.total_compensation, salary.currency, displayCurrency));
  const averageComp = average(totals);
  const highestRecord = summaryRecords
    .slice()
    .sort(
      (a, b) =>
        convertAmount(b.total_compensation, b.currency, displayCurrency) -
        convertAmount(a.total_compensation, a.currency, displayCurrency)
    )[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "TalentDash Salary Intelligence",
    description: "Salary compensation records by company, role, level, and location."
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">{results.total} records</p>
          <h1 className="mt-2 text-3xl font-semibold text-neutral-950">Salary intelligence</h1>
          <p className="mt-2 max-w-2xl text-neutral-600">
            Compare compensation across roles, levels, companies, and markets using normalized total compensation data.
          </p>
        </div>
        <CurrencyToggle current={displayCurrency} params={params} />
      </div>
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Record count" value={results.total.toLocaleString("en-US")} helper="Matching current filters" />
          <Stat label="Average compensation" value={formatCompactMoney(averageComp, displayCurrency)} helper={`Displayed in ${displayCurrency}`} />
          <Stat
            label="Highest paying company"
            value={highestRecord?.company.name ?? "No data"}
            helper={highestRecord ? formatCompactMoney(convertAmount(highestRecord.total_compensation, highestRecord.currency, displayCurrency), displayCurrency) : undefined}
          />
        </div>
        <SalaryFilters params={params} />
        <div className="flex justify-end">
          <Link href="/salaries" className="text-sm font-semibold text-neutral-600 hover:text-neutral-950">
            Clear filters
          </Link>
        </div>
        <SalaryTable records={results.records} displayCurrency={displayCurrency} params={params} />
        <Pagination page={results.page} totalPages={results.totalPages} params={params} />
      </div>
    </section>
  );
}
