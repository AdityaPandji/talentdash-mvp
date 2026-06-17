import type { Company, Salary } from "@prisma/client";

export type SalaryWithCompany = Salary & {
  company: Company;
};

export type CompareDelta = {
  base_salary: number;
  bonus: number;
  stock: number;
  total_compensation: number;
  experience_years: number;
};
