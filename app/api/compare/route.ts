import { NextRequest, NextResponse } from "next/server";
import { convertAmount } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const s1 = request.nextUrl.searchParams.get("s1");
  const s2 = request.nextUrl.searchParams.get("s2");

  if (!s1 || !s2) {
    return NextResponse.json({ error: "Both s1 and s2 salary ids are required." }, { status: 400 });
  }

  const [record1, record2] = await Promise.all([
    prisma.salary.findUnique({ where: { id: s1 }, include: { company: true } }),
    prisma.salary.findUnique({ where: { id: s2 }, include: { company: true } })
  ]);

  if (!record1 || !record2) {
    return NextResponse.json({ error: "One or both salary records were not found." }, { status: 404 });
  }

  return NextResponse.json({
    record1,
    record2,
    delta: {
      currency: "INR",
      base_salary: convertAmount(record2.base_salary, record2.currency, "INR") - convertAmount(record1.base_salary, record1.currency, "INR"),
      bonus: convertAmount(record2.bonus, record2.currency, "INR") - convertAmount(record1.bonus, record1.currency, "INR"),
      stock: convertAmount(record2.stock, record2.currency, "INR") - convertAmount(record1.stock, record1.currency, "INR"),
      total_compensation:
        convertAmount(record2.total_compensation, record2.currency, "INR") -
        convertAmount(record1.total_compensation, record1.currency, "INR"),
      experience_years: record2.experience_years - record1.experience_years
    }
  });
}
