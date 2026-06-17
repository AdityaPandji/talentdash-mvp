import { Currency, Level, Prisma, Source } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const sortableFields = new Set([
  "company",
  "role",
  "level",
  "location",
  "experience_years",
  "base_salary",
  "stock",
  "total_compensation",
  "submitted_at"
]);

export type SalarySearchParams = {
  page?: string;
  limit?: string;
  company?: string;
  role?: string;
  level?: string;
  location?: string;
  currency?: string;
  displayCurrency?: string;
  sort?: string;
  order?: string;
};

export function parsePagination(params: SalarySearchParams) {
  const page = Math.max(Number(params.page ?? 1) || 1, 1);
  const limit = Math.min(Math.max(Number(params.limit ?? 20) || 20, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

export function buildSalaryWhere(params: SalarySearchParams): Prisma.SalaryWhereInput {
  const where: Prisma.SalaryWhereInput = {};

  if (params.company) {
    where.company = {
      name: {
        contains: params.company,
        mode: "insensitive"
      }
    };
  }

  if (params.role) {
    where.role = {
      contains: params.role,
      mode: "insensitive"
    };
  }

  if (params.level && Object.values(Level).includes(params.level as Level)) {
    where.level = params.level as Level;
  }

  if (params.location) {
    where.location = {
      contains: params.location,
      mode: "insensitive"
    };
  }

  if (params.currency && Object.values(Currency).includes(params.currency as Currency)) {
    where.currency = params.currency as Currency;
  }

  return where;
}

export function buildSalaryOrderBy(params: SalarySearchParams): Prisma.SalaryOrderByWithRelationInput {
  const sort = sortableFields.has(params.sort ?? "") ? params.sort! : "submitted_at";
  const direction = params.order === "asc" ? "asc" : "desc";

  if (sort === "company") {
    return { company: { name: direction } };
  }

  return { [sort]: direction };
}

export async function getSalaryResults(params: SalarySearchParams) {
  const { page, limit, skip } = parsePagination(params);
  const where = buildSalaryWhere(params);
  const orderBy = buildSalaryOrderBy(params);

  try {
    const [records, total] = await Promise.all([
      prisma.salary.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { company: true }
      }),
      prisma.salary.count({ where })
    ]);

    return {
      records,
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    };
  } catch {
    return {
      records: [],
      page,
      limit,
      total: 0,
      totalPages: 1
    };
  }
}

export function parseSalaryId(value: string | null) {
  return value && value.trim().length > 0 ? value.trim() : null;
}

export const allowedLevels = Object.values(Level);
export const allowedCurrencies = Object.values(Currency);
export const allowedSources = Object.values(Source);
