import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelDistribution } from "@/components/features/level-distribution";
import { SalaryTable } from "@/components/features/salary-table";
import { Stat } from "@/components/ui/stat";
import { convertAmount, formatCompactMoney, median } from "@/lib/format";
import { buildRolePopularity, safeQuery } from "@/lib/insights";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const companies = await safeQuery(() => prisma.company.findMany({ select: { slug: true } }), []);
  return companies.map((company) => ({ slug: company.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const company = await safeQuery(() => prisma.company.findUnique({ where: { slug } }), null);
  if (!company) return { title: "Company not found" };

  return {
    title: `${company.name} Salaries`,
    description: `Explore ${company.name} compensation, salary range, top roles, recent salaries, and level distribution.`,
    alternates: { canonical: `/companies/${company.slug}` },
    openGraph: {
      title: `${company.name} Salary Data | TalentDash`,
      description: `Median compensation, salary range, top roles, and salary records for ${company.name}.`,
      url: `/companies/${company.slug}`
    }
  };
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await safeQuery(
    () =>
      prisma.company.findUnique({
        where: { slug },
        include: {
          salaries: {
            include: { company: true },
            orderBy: { total_compensation: "desc" }
          }
        }
      }),
    null
  );

  if (!company) notFound();

  const totals = company.salaries.map((salary) => convertAmount(salary.total_compensation, salary.currency, "INR"));
  const medianTc = median(totals);
  const minTc = totals.length > 0 ? Math.min(...totals) : 0;
  const maxTc = totals.length > 0 ? Math.max(...totals) : 0;
  const distribution = company.salaries.reduce<Record<string, number>>((acc, salary) => {
    acc[salary.level] = (acc[salary.level] ?? 0) + 1;
    return acc;
  }, {});
  const topRoles = buildRolePopularity(company.salaries).slice(0, 5);
  const recentSalaries = [...company.salaries].sort((a, b) => b.submitted_at.getTime() - a.submitted_at.getTime()).slice(0, 5);
  const topTwo = company.salaries.slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: `/companies/${company.slug}`,
    foundingDate: company.founded_year?.toString(),
    location: company.headquarters,
    industry: company.industry
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Link href="/companies" className="text-sm font-semibold text-neutral-500 hover:text-neutral-950">
            Back to companies
          </Link>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">{company.industry}</p>
          <h1 className="mt-2 text-4xl font-semibold text-neutral-950">{company.name} salaries</h1>
          <p className="mt-3 max-w-2xl text-neutral-600">
            Compensation overview for {company.name}, headquartered in {company.headquarters}. TalentDash tracks salary
            records across levels, roles, and locations for market comparison.
          </p>
        </div>
        <div className="border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-950">Company overview</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <OverviewMetric label="Founded" value={company.founded_year?.toString() ?? "Unknown"} />
            <OverviewMetric label="Headcount" value={company.headcount_range} />
            <OverviewMetric label="Records" value={company.salaries.length.toLocaleString("en-US")} />
            <OverviewMetric label="Headquarters" value={company.headquarters} />
          </dl>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Median TC" value={formatCompactMoney(medianTc, "INR")} helper="Normalized to INR" />
        <Stat label="Salary range" value={`${formatCompactMoney(minTc, "INR")} - ${formatCompactMoney(maxTc, "INR")}`} />
        <Stat label="Record count" value={company.salaries.length.toLocaleString("en-US")} />
        <Stat label="Top paying role" value={topRoles[0]?.role ?? "No data"} helper={topRoles[0] ? formatCompactMoney(topRoles[0].medianTc, "INR") : undefined} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <LevelDistribution values={distribution} />
        <div className="border border-neutral-200 bg-white p-4">
          <h2 className="text-base font-semibold text-neutral-950">Top paying roles</h2>
          <div className="mt-4 divide-y divide-neutral-100">
            {topRoles.map((role) => (
              <Link key={role.role} href={`/salaries?company=${encodeURIComponent(company.name)}&role=${encodeURIComponent(role.role)}`} className="flex items-center justify-between py-3 hover:bg-neutral-50">
                <span className="font-medium text-neutral-900">{role.role}</span>
                <span className="text-sm text-neutral-500">
                  {formatCompactMoney(role.medianTc, "INR")} - {role.count} records
                </span>
              </Link>
            ))}
            {topRoles.length === 0 ? <p className="py-6 text-sm text-neutral-500">No role data yet.</p> : null}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-neutral-950">Recent salaries</h2>
            <Link href={`/salaries?company=${encodeURIComponent(company.name)}`} className="text-sm font-semibold text-neutral-700 hover:text-neutral-950">
              View all salaries
            </Link>
          </div>
          <SalaryTable records={recentSalaries} displayCurrency="INR" sortable={false} />
        </div>
        <aside className="border border-neutral-200 bg-neutral-950 p-5 text-white">
          <h2 className="text-lg font-semibold">Compare {company.name} offers</h2>
          <p className="mt-2 text-sm text-neutral-300">
            Put two records side by side to see base, bonus, stock, and total compensation deltas.
          </p>
          {topTwo.length >= 2 ? (
            <Link href={`/compare?s1=${topTwo[0].id}&s2=${topTwo[1].id}`} className="mt-5 inline-flex bg-white px-4 py-2 font-semibold text-neutral-950 hover:bg-neutral-100">
              Compare top records
            </Link>
          ) : (
            <Link href="/compare" className="mt-5 inline-flex bg-white px-4 py-2 font-semibold text-neutral-950 hover:bg-neutral-100">
              Open compare
            </Link>
          )}
        </aside>
      </div>
    </section>
  );
}

function OverviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="mt-1 font-semibold text-neutral-950">{value}</dd>
    </div>
  );
}
