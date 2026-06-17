import type { Company, Currency, Salary } from "@prisma/client";
import { average, convertAmount, median } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export type SalaryRecord = Salary & { company: Company };

export type CompanyInsight = {
  company: Company;
  recordCount: number;
  medianTc: number;
  averageTc: number;
  minTc: number;
  maxTc: number;
  topRole: string;
  verifiedRatio: number;
};

export type WorkplaceRank = CompanyInsight & {
  compensationScore: number;
  growthScore: number;
  workplaceScore: number;
  overallScore: number;
};

export async function safeQuery<T>(query: () => Promise<T>, fallback: T) {
  try {
    return await query();
  } catch {
    return fallback;
  }
}

export function toInrTotal(salary: Pick<Salary, "total_compensation" | "currency">) {
  return convertAmount(salary.total_compensation, salary.currency, "INR");
}

export function toDisplayAmount(amount: number, from: Currency, to: Currency) {
  return convertAmount(amount, from, to);
}

export function buildCompanyInsights(companies: (Company & { salaries: Salary[] })[]): CompanyInsight[] {
  return companies.map((company) => {
    const totals = company.salaries.map(toInrTotal);
    const roleCounts = company.salaries.reduce<Record<string, number>>((acc, salary) => {
      acc[salary.role] = (acc[salary.role] ?? 0) + 1;
      return acc;
    }, {});
    const topRole = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No salary data";
    const verifiedCount = company.salaries.filter((salary) => salary.is_verified).length;

    return {
      company,
      recordCount: company.salaries.length,
      medianTc: median(totals),
      averageTc: average(totals),
      minTc: totals.length ? Math.min(...totals) : 0,
      maxTc: totals.length ? Math.max(...totals) : 0,
      topRole,
      verifiedRatio: company.salaries.length ? verifiedCount / company.salaries.length : 0
    };
  });
}

export function buildRolePopularity(records: SalaryRecord[]) {
  return Object.entries(
    records.reduce<Record<string, { count: number; totals: number[] }>>((acc, salary) => {
      acc[salary.role] = acc[salary.role] ?? { count: 0, totals: [] };
      acc[salary.role].count += 1;
      acc[salary.role].totals.push(toInrTotal(salary));
      return acc;
    }, {})
  )
    .map(([role, value]) => ({
      role,
      count: value.count,
      medianTc: median(value.totals)
    }))
    .sort((a, b) => b.count - a.count || b.medianTc - a.medianTc);
}

export function buildPopularComparisons(records: SalaryRecord[]) {
  const sorted = [...records].sort((a, b) => toInrTotal(b) - toInrTotal(a));
  const pairs: { label: string; href: string; helper: string }[] = [];

  for (let index = 0; index < sorted.length - 1 && pairs.length < 4; index += 2) {
    const first = sorted[index];
    const second = sorted[index + 1];
    pairs.push({
      label: `${first.company.name} vs ${second.company.name}`,
      href: `/compare?s1=${first.id}&s2=${second.id}`,
      helper: `${first.level.replace("_", " ")} and ${second.level.replace("_", " ")} compensation`
    });
  }

  return pairs;
}

export async function getPlatformData() {
  return safeQuery(
    async () => {
      const [companies, salaries] = await Promise.all([
        prisma.company.findMany({
          include: { salaries: true },
          orderBy: { name: "asc" }
        }),
        prisma.salary.findMany({
          include: { company: true },
          orderBy: { submitted_at: "desc" }
        })
      ]);
      const companyInsights = buildCompanyInsights(companies);
      const salaryTotals = salaries.map(toInrTotal);

      return {
        companies,
        salaries,
        companyInsights,
        stats: {
          companyCount: companies.length,
          salaryCount: salaries.length,
          locationCount: new Set(salaries.map((salary) => salary.location)).size,
          medianTc: median(salaryTotals),
          averageTc: average(salaryTotals)
        },
        topCompanies: [...companyInsights].sort((a, b) => b.medianTc - a.medianTc).slice(0, 5),
        popularRoles: buildRolePopularity(salaries).slice(0, 6),
        popularComparisons: buildPopularComparisons(salaries)
      };
    },
    {
      companies: [],
      salaries: [],
      companyInsights: [],
      stats: {
        companyCount: 0,
        salaryCount: 0,
        locationCount: 0,
        medianTc: 0,
        averageTc: 0
      },
      topCompanies: [],
      popularRoles: [],
      popularComparisons: []
    }
  );
}

export function buildWorkplaceRanks(insights: CompanyInsight[]): WorkplaceRank[] {
  const maxMedian = Math.max(...insights.map((company) => company.medianTc), 1);
  const maxRecords = Math.max(...insights.map((company) => company.recordCount), 1);
  const currentYear = new Date().getFullYear();

  return insights
    .map((insight) => {
      const age = insight.company.founded_year ? Math.max(currentYear - insight.company.founded_year, 1) : 20;
      const compensationScore = Math.round((insight.medianTc / maxMedian) * 100);
      const growthScore = Math.round(Math.min(100, (insight.recordCount / maxRecords) * 65 + Math.max(0, 35 - age)));
      const workplaceScore = Math.round(Math.min(100, insight.verifiedRatio * 50 + (insight.recordCount / maxRecords) * 35 + 15));
      const overallScore = Math.round(compensationScore * 0.5 + growthScore * 0.25 + workplaceScore * 0.25);

      return {
        ...insight,
        compensationScore,
        growthScore,
        workplaceScore,
        overallScore
      };
    })
    .sort((a, b) => b.overallScore - a.overallScore);
}
