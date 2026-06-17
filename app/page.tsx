import type { Metadata } from "next";
import Link from "next/link";
import { Stat } from "@/components/ui/stat";
import { formatCompactMoney } from "@/lib/format";
import { getPlatformData } from "@/lib/insights";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Salary Intelligence for Engineering Teams",
  description: "Explore company compensation, role benchmarks, workplace rankings, and salary comparisons from TalentDash.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "TalentDash | Salary Intelligence",
    description: "Open salary intelligence for companies, roles, levels, locations, and comparisons.",
    url: "/"
  }
};

export default async function HomePage() {
  const data = await getPlatformData();
  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "TalentDash Salary Dataset",
    description: "Normalized salary compensation records across companies, levels, roles, and locations.",
    keywords: ["salary", "compensation", "engineering salaries", "company pay"]
  };

  return (
    <section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }} />
      <div className="border-b border-neutral-200 bg-[#f7f7f3]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">Salary intelligence platform</p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[0] text-neutral-950 sm:text-5xl">
              Understand what top companies pay across levels, roles, and locations.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-neutral-600">
              TalentDash turns compensation submissions into clear market benchmarks, company profiles, workplace rankings,
              and side-by-side salary comparisons for engineering talent.
            </p>
            <form action="/salaries" className="mt-8 flex max-w-2xl flex-col gap-3 bg-white p-2 shadow-sm ring-1 ring-neutral-200 sm:flex-row">
              <input
                name="company"
                placeholder="Search Google, SDE II, Bengaluru..."
                className="min-h-12 flex-1 px-4 outline-none"
              />
              <button className="min-h-12 bg-neutral-950 px-6 font-semibold text-white hover:bg-neutral-800">Search salaries</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/companies" className="border border-neutral-300 bg-white px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-100">
                Browse companies
              </Link>
              <Link href="/compare" className="border border-neutral-300 bg-white px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-100">
                Compare offers
              </Link>
              <Link href="/workplace-index" className="border border-neutral-300 bg-white px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-100">
                View index
              </Link>
            </div>
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <Stat label="Salary records" value={data.stats.salaryCount.toLocaleString("en-US")} helper="Seeded from realistic market data" />
            <Stat label="Companies tracked" value={data.stats.companyCount.toLocaleString("en-US")} helper={`${data.stats.locationCount} locations covered`} />
            <Stat label="Median TC" value={formatCompactMoney(data.stats.medianTc, "INR")} helper="Normalized to INR" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">Market leaders</p>
              <h2 className="mt-1 text-2xl font-semibold text-neutral-950">Top paying companies</h2>
            </div>
            <Link href="/companies?sort=median" className="text-sm font-semibold text-neutral-700 hover:text-neutral-950">
              View all
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-5">
            {data.topCompanies.map((item) => (
              <Link key={item.company.id} href={`/companies/${item.company.slug}`} className="border border-neutral-200 bg-white p-4 hover:border-neutral-400">
                <p className="font-semibold text-neutral-950">{item.company.name}</p>
                <p className="mt-2 text-2xl font-semibold text-neutral-950">{formatCompactMoney(item.medianTc, "INR")}</p>
                <p className="mt-1 text-sm text-neutral-500">{item.recordCount} records</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-950">Popular roles</h2>
            <div className="mt-4 divide-y divide-neutral-200 border border-neutral-200 bg-white">
              {data.popularRoles.map((role) => (
                <Link key={role.role} href={`/salaries?role=${encodeURIComponent(role.role)}`} className="flex items-center justify-between px-4 py-3 hover:bg-neutral-50">
                  <span className="font-medium text-neutral-900">{role.role}</span>
                  <span className="text-sm text-neutral-500">
                    {role.count} records - {formatCompactMoney(role.medianTc, "INR")}
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-neutral-950">Popular comparisons</h2>
            <div className="mt-4 divide-y divide-neutral-200 border border-neutral-200 bg-white">
              {data.popularComparisons.map((comparison) => (
                <Link key={comparison.href} href={comparison.href} className="block px-4 py-3 hover:bg-neutral-50">
                  <p className="font-medium text-neutral-900">{comparison.label}</p>
                  <p className="mt-1 text-sm text-neutral-500">{comparison.helper}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
