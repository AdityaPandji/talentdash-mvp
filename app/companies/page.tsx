import type { Metadata } from "next";
import Link from "next/link";
import { Stat } from "@/components/ui/stat";
import { formatCompactMoney } from "@/lib/format";
import { buildCompanyInsights, safeQuery } from "@/lib/insights";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Companies",
  description: "Search and compare companies by median compensation, industry, and salary record coverage.",
  alternates: { canonical: "/companies" },
  openGraph: {
    title: "Companies | TalentDash",
    description: "Company compensation profiles with median total compensation and salary record coverage.",
    url: "/companies"
  }
};

export default async function CompaniesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const sort = params.sort ?? "median";
  const companies = await safeQuery(
    () =>
      prisma.company.findMany({
        include: { salaries: true },
        orderBy: { name: "asc" }
      }),
    []
  );
  const insights = buildCompanyInsights(companies)
    .filter((item) => {
      if (!query) return true;
      return (
        item.company.name.toLowerCase().includes(query) ||
        item.company.industry.toLowerCase().includes(query) ||
        item.company.headquarters.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (sort === "name") return a.company.name.localeCompare(b.company.name);
      if (sort === "records") return b.recordCount - a.recordCount || a.company.name.localeCompare(b.company.name);
      if (sort === "industry") return a.company.industry.localeCompare(b.company.industry) || a.company.name.localeCompare(b.company.name);
      return b.medianTc - a.medianTc || a.company.name.localeCompare(b.company.name);
    });
  const totalRecords = insights.reduce((sum, item) => sum + item.recordCount, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "TalentDash Companies",
    description: "Company salary intelligence profiles."
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">Company intelligence</p>
        <h1 className="mt-2 text-3xl font-semibold text-neutral-950">Companies</h1>
        <p className="mt-2 max-w-2xl text-neutral-600">
          Find company compensation profiles, median total compensation, industries, and salary record coverage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Companies" value={insights.length.toLocaleString("en-US")} />
        <Stat label="Salary records" value={totalRecords.toLocaleString("en-US")} />
        <Stat label="Top median TC" value={formatCompactMoney(insights[0]?.medianTc ?? 0, "INR")} helper={insights[0]?.company.name ?? "No company data"} />
      </div>

      <form action="/companies" className="mt-6 grid gap-3 border border-neutral-200 bg-white p-4 md:grid-cols-[1fr_180px_120px]">
        <input name="q" placeholder="Search company, industry, or headquarters" defaultValue={params.q} className="border border-neutral-300 px-3 py-2" />
        <select name="sort" defaultValue={sort} className="border border-neutral-300 px-3 py-2">
          <option value="median">Sort by median TC</option>
          <option value="records">Sort by records</option>
          <option value="name">Sort by name</option>
          <option value="industry">Sort by industry</option>
        </select>
        <button className="bg-neutral-950 px-4 py-2 font-semibold text-white hover:bg-neutral-800">Apply</button>
      </form>

      <div className="mt-6 overflow-x-auto border border-neutral-200 bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-[0] text-neutral-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Industry</th>
              <th className="px-4 py-3">Headquarters</th>
              <th className="px-4 py-3">Median TC</th>
              <th className="px-4 py-3">Records</th>
              <th className="px-4 py-3">Top role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {insights.map((item) => (
              <tr key={item.company.id} className="hover:bg-neutral-50">
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-950">
                  <Link className="hover:underline" href={`/companies/${item.company.slug}`}>
                    {item.company.name}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{item.company.industry}</td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{item.company.headquarters}</td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-950">{formatCompactMoney(item.medianTc, "INR")}</td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{item.recordCount}</td>
                <td className="min-w-56 px-4 py-3 text-neutral-700">{item.topRole}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {insights.length === 0 ? (
        <div className="mt-4 border border-neutral-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-neutral-950">No companies found</h2>
          <p className="mt-2 text-sm text-neutral-500">Try a broader company, industry, or headquarters search.</p>
          <Link href="/companies" className="mt-4 inline-flex border border-neutral-300 px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-100">
            Clear search
          </Link>
        </div>
      ) : null}
    </section>
  );
}
