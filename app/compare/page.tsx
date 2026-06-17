import type { Metadata } from "next";
import type { Currency } from "@prisma/client";
import Link from "next/link";
import { LevelBadge } from "@/components/ui/level-badge";
import { Stat } from "@/components/ui/stat";
import { convertAmount, formatCompactMoney } from "@/lib/format";
import { buildPopularComparisons, safeQuery, type SalaryRecord } from "@/lib/insights";
import { prisma } from "@/lib/prisma";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Compare Salaries",
  description: "Compare two salary records side by side with compensation deltas.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare Salaries | TalentDash",
    description: "Side-by-side salary comparison across companies, levels, and locations.",
    url: "/compare"
  }
};

export default async function ComparePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const displayCurrency = ((params.displayCurrency as Currency) || "INR") as Currency;
  const salaries = await safeQuery(
    () =>
      prisma.salary.findMany({
        take: 100,
        orderBy: { total_compensation: "desc" },
        include: { company: true }
      }),
    []
  );
  const selected1 = params.s1 ?? salaries[0]?.id;
  const selected2 = params.s2 ?? salaries[1]?.id;
  const selectedRecords = await safeQuery(
    () =>
      prisma.salary.findMany({
        where: { id: { in: [selected1, selected2].filter(Boolean) as string[] } },
        include: { company: true }
      }),
    []
  );
  const merged = [...salaries, ...selectedRecords].filter(
    (salary, index, list) => list.findIndex((item) => item.id === salary.id) === index
  );
  const record1 = merged.find((salary) => salary.id === selected1);
  const record2 = merged.find((salary) => salary.id === selected2);
  const sameRecord = Boolean(record1 && record2 && record1.id === record2.id);
  const hasValidComparison = Boolean(record1 && record2 && !sameRecord);
  const delta = hasValidComparison
    ? buildDelta(record1!, record2!, displayCurrency)
    : { base: 0, bonus: 0, stock: 0, total: 0, experience: 0 };
  const winner = hasValidComparison ? (delta.total > 0 ? record2 : record1) : null;
  const popularComparisons = buildPopularComparisons(merged);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "TalentDash Salary Compare",
    applicationCategory: "BusinessApplication"
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">Offer comparison</p>
          <h1 className="mt-2 text-3xl font-semibold text-neutral-950">Compare salary records</h1>
          <p className="mt-2 max-w-2xl text-neutral-600">
            Select two records to inspect base salary, bonus, equity, total compensation, and experience deltas.
          </p>
        </div>
        {winner ? (
          <div className="border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">Winner</p>
            <p className="mt-1 text-xl font-semibold text-emerald-950">
              {winner.company.name} - {winner.level.replace("_", " ")}
            </p>
            <p className="mt-1 text-sm text-emerald-800">{formatCompactMoney(Math.abs(delta.total), displayCurrency)} higher TC</p>
          </div>
        ) : null}
      </div>

      <form action="/compare" className="grid gap-3 border border-neutral-200 bg-white p-4 md:grid-cols-[1fr_1fr_120px_120px]">
        <select name="s1" defaultValue={selected1} className="border border-neutral-300 px-3 py-2">
          {merged.map((salary) => (
            <option key={salary.id} value={salary.id}>
              {salary.company.name} - {salary.role} - {salary.level.replace("_", " ")} - {salary.location}
            </option>
          ))}
        </select>
        <select name="s2" defaultValue={selected2} className="border border-neutral-300 px-3 py-2">
          {merged.map((salary) => (
            <option key={salary.id} value={salary.id}>
              {salary.company.name} - {salary.role} - {salary.level.replace("_", " ")} - {salary.location}
            </option>
          ))}
        </select>
        <select name="displayCurrency" defaultValue={displayCurrency} className="border border-neutral-300 px-3 py-2">
          {(["INR", "USD", "GBP", "EUR"] as Currency[]).map((currency) => (
            <option key={currency}>{currency}</option>
          ))}
        </select>
        <button className="bg-neutral-950 px-4 py-2 font-semibold text-white hover:bg-neutral-800">Compare</button>
      </form>

      {sameRecord ? (
        <div className="mt-6 border border-amber-200 bg-amber-50 p-5 text-amber-900">
          Choose two different salary records to calculate a meaningful compensation delta.
        </div>
      ) : null}

      {hasValidComparison ? (
        <>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <Stat label="Total comp delta" value={formatCompactMoney(Math.abs(delta.total), displayCurrency)} helper={delta.total >= 0 ? "Record 2 pays more" : "Record 1 pays more"} />
            <Stat label="Base delta" value={formatCompactMoney(Math.abs(delta.base), displayCurrency)} />
            <Stat label="Equity delta" value={formatCompactMoney(Math.abs(delta.stock), displayCurrency)} />
            <Stat label="Experience delta" value={`${Math.abs(delta.experience).toFixed(1)} yrs`} />
          </div>
          <DeltaBars delta={delta} displayCurrency={displayCurrency} />
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <CompareCard salary={record1!} displayCurrency={displayCurrency} title="Record 1" isWinner={winner?.id === record1!.id} />
            <CompareCard salary={record2!} displayCurrency={displayCurrency} title="Record 2" isWinner={winner?.id === record2!.id} />
          </div>
        </>
      ) : !sameRecord ? (
        <div className="mt-6 border border-neutral-200 bg-white p-10 text-center text-neutral-600">
          Select two salary records to compare. If a shared link contains invalid records, choose fresh options above.
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-neutral-950">Popular comparisons</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {popularComparisons.map((comparison) => (
            <Link key={comparison.href} href={comparison.href} className="border border-neutral-200 bg-white p-4 hover:border-neutral-400">
              <p className="font-semibold text-neutral-950">{comparison.label}</p>
              <p className="mt-2 text-sm text-neutral-500">{comparison.helper}</p>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}

function buildDelta(record1: SalaryRecord, record2: SalaryRecord, displayCurrency: Currency) {
  return {
    base: convertAmount(record2.base_salary, record2.currency, displayCurrency) - convertAmount(record1.base_salary, record1.currency, displayCurrency),
    bonus: convertAmount(record2.bonus, record2.currency, displayCurrency) - convertAmount(record1.bonus, record1.currency, displayCurrency),
    stock: convertAmount(record2.stock, record2.currency, displayCurrency) - convertAmount(record1.stock, record1.currency, displayCurrency),
    total:
      convertAmount(record2.total_compensation, record2.currency, displayCurrency) -
      convertAmount(record1.total_compensation, record1.currency, displayCurrency),
    experience: record2.experience_years - record1.experience_years
  };
}

function DeltaBars({ delta, displayCurrency }: { delta: ReturnType<typeof buildDelta>; displayCurrency: Currency }) {
  const rows = [
    ["Base", delta.base],
    ["Bonus", delta.bonus],
    ["Stock", delta.stock],
    ["Total compensation", delta.total]
  ] as const;
  const max = Math.max(...rows.map(([, value]) => Math.abs(value)), 1);

  return (
    <div className="mt-6 border border-neutral-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-neutral-950">Delta visualization</h2>
      <div className="mt-4 space-y-4">
        {rows.map(([label, value]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-neutral-700">{label}</span>
              <span className="text-neutral-500">{formatCompactMoney(Math.abs(value), displayCurrency)}</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div className="flex justify-end bg-neutral-100">
                <div className="h-2 bg-blue-600" style={{ width: value < 0 ? `${(Math.abs(value) / max) * 100}%` : "0%" }} />
              </div>
              <div className="bg-neutral-100">
                <div className="h-2 bg-emerald-600" style={{ width: value >= 0 ? `${(Math.abs(value) / max) * 100}%` : "0%" }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompareCard({
  salary,
  displayCurrency,
  title,
  isWinner
}: {
  salary: SalaryRecord;
  displayCurrency: Currency;
  title: string;
  isWinner: boolean;
}) {
  return (
    <article className="border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-500">{title}</p>
          <h2 className="mt-1 text-2xl font-semibold text-neutral-950">{salary.company.name}</h2>
          <p className="mt-1 text-neutral-600">{salary.role}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {isWinner ? <span className="bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">Winner</span> : null}
          <LevelBadge level={salary.level} />
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <Metric label="Location" value={salary.location} />
        <Metric label="Experience" value={`${salary.experience_years} yrs`} />
        <Metric label="Base" value={formatCompactMoney(convertAmount(salary.base_salary, salary.currency, displayCurrency), displayCurrency)} />
        <Metric label="Bonus" value={formatCompactMoney(convertAmount(salary.bonus, salary.currency, displayCurrency), displayCurrency)} />
        <Metric label="Stock" value={formatCompactMoney(convertAmount(salary.stock, salary.currency, displayCurrency), displayCurrency)} />
        <Metric
          label="Total comp"
          value={formatCompactMoney(convertAmount(salary.total_compensation, salary.currency, displayCurrency), displayCurrency)}
        />
      </dl>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="mt-1 font-semibold text-neutral-950">{value}</dd>
    </div>
  );
}
