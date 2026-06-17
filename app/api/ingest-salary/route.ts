import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify, toNormalizedCompanyName } from "@/lib/normalize";
import { validateSalaryInput } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ errors: { body: ["Request body must be valid JSON."] } }, { status: 400 });
  }

  const validation = validateSalaryInput(body ?? {});
  if (!validation.data) {
    return NextResponse.json({ errors: validation.errors }, { status: 422 });
  }

  const data = validation.data;
  const normalizedName = toNormalizedCompanyName(data.company_name);
  const submittedAfter = new Date(Date.now() - 1000 * 60 * 60 * 48);
  const totalCompensation = data.base_salary + data.bonus + data.stock;

  const company = await prisma.company.upsert({
    where: { normalized_name: normalizedName },
    update: { name: data.company_name },
    create: {
      name: data.company_name,
      slug: slugify(data.company_name),
      normalized_name: normalizedName,
      industry: "Unknown",
      headquarters: "Unknown",
      headcount_range: "Unknown"
    }
  });

  const duplicate = await prisma.salary.findFirst({
    where: {
      company_id: company.id,
      role: { equals: data.role, mode: "insensitive" },
      level: data.level,
      location: { equals: data.location, mode: "insensitive" },
      currency: data.currency,
      experience_years: data.experience_years,
      base_salary: data.base_salary,
      bonus: data.bonus,
      stock: data.stock,
      submitted_at: { gte: submittedAfter }
    }
  });

  if (duplicate) {
    return NextResponse.json(
      {
        error: "Duplicate salary submission detected within the last 48 hours.",
        duplicate_id: duplicate.id
      },
      { status: 409 }
    );
  }

  const salary = await prisma.salary.create({
    data: {
      company_id: company.id,
      role: data.role,
      level: data.level,
      location: data.location,
      currency: data.currency,
      experience_years: data.experience_years,
      base_salary: data.base_salary,
      bonus: data.bonus,
      stock: data.stock,
      total_compensation: totalCompensation,
      source: data.source,
      confidence_score: data.confidence_score,
      is_verified: data.is_verified
    },
    include: { company: true }
  });

  return NextResponse.json({ salary }, { status: 201 });
}
