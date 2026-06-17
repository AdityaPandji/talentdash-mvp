import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { convertAmount, median } from "@/lib/format";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      salaries: {
        orderBy: { total_compensation: "desc" }
      }
    }
  });

  if (!company) {
    return NextResponse.json({ error: "Company not found." }, { status: 404 });
  }

  const levelDistribution = company.salaries.reduce<Record<string, number>>((acc, salary) => {
    acc[salary.level] = (acc[salary.level] ?? 0) + 1;
    return acc;
  }, {});

  return NextResponse.json({
    company,
    salary_records: company.salaries,
    median_total_compensation: median(company.salaries.map((salary) => convertAmount(salary.total_compensation, salary.currency, "INR"))),
    level_distribution: levelDistribution
  });
}
