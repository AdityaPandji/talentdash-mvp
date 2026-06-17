import type { Metadata } from "next";
import Link from "next/link";
import { Stat } from "@/components/ui/stat";
import { formatCompactMoney } from "@/lib/format";
import { buildWorkplaceRanks, getPlatformData } from "@/lib/insights";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Workplace Index",
  description: "Rank companies by compensation, growth, workplace confidence, and overall TalentDash score.",
  alternates: { canonical: "/workplace-index" },
  openGraph: {
    title: "Workplace Index | TalentDash",
    description: "Compensation-led company rankings using available salary intelligence data.",
    url: "/workplace-index"
  }
};

export default async function WorkplaceIndexPage() {
  const data = await getPlatformData();
  const ranks = buildWorkplaceRanks(data.companyInsights);
  const leader = ranks[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "TalentDash Workplace Index",
    description: "Company ranking derived from compensation, growth, and workplace confidence signals."
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-neutral-500">Ranked intelligence</p>
        <h1 className="mt-2 text-3xl font-semibold text-neutral-950">Workplace Index</h1>
        <p className="mt-2 max-w-3xl text-neutral-600">
          TalentDash ranks companies using compensation strength, data depth, growth signals, and workplace confidence from
          available salary records.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Companies ranked" value={ranks.length.toLocaleString("en-US")} />
        <Stat label="Index leader" value={leader?.company.name ?? "No data"} />
        <Stat label="Leader median TC" value={formatCompactMoney(leader?.medianTc ?? 0, "INR")} />
        <Stat label="Top overall score" value={leader ? `${leader.overallScore}/100` : "0/100"} />
      </div>

      <div className="mt-6 overflow-x-auto border border-neutral-200 bg-white">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-[0] text-neutral-500">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Median TC</th>
              <th className="px-4 py-3">Comp score</th>
              <th className="px-4 py-3">Growth score</th>
              <th className="px-4 py-3">Workplace score</th>
              <th className="px-4 py-3">Overall</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {ranks.map((rank, index) => (
              <tr key={rank.company.id} className="hover:bg-neutral-50">
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-950">#{index + 1}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Link href={`/companies/${rank.company.slug}`} className="font-semibold text-neutral-950 hover:underline">
                    {rank.company.name}
                  </Link>
                  <p className="mt-1 text-xs text-neutral-500">{rank.company.industry}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-950">{formatCompactMoney(rank.medianTc, "INR")}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <ScoreBar value={rank.compensationScore} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <ScoreBar value={rank.growthScore} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <ScoreBar value={rank.workplaceScore} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-lg font-semibold text-neutral-950">{rank.overallScore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ranks.length === 0 ? (
        <div className="mt-4 border border-neutral-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-neutral-950">No companies to rank yet</h2>
          <p className="mt-2 text-sm text-neutral-500">Seed salary data to populate the workplace index.</p>
        </div>
      ) : null}
    </section>
  );
}

function ScoreBar({ value }: { value: number }) {
  return (
    <div className="flex min-w-36 items-center gap-2">
      <div className="h-2 flex-1 bg-neutral-100">
        <div className="h-2 bg-neutral-950" style={{ width: `${value}%` }} />
      </div>
      <span className="w-8 text-right text-xs font-semibold text-neutral-700">{value}</span>
    </div>
  );
}
