import { Currency, Level, Source } from "@prisma/client";

export type IngestSalaryInput = {
  company_name?: unknown;
  role?: unknown;
  level?: unknown;
  location?: unknown;
  currency?: unknown;
  experience_years?: unknown;
  base_salary?: unknown;
  bonus?: unknown;
  stock?: unknown;
  source?: unknown;
  confidence_score?: unknown;
  is_verified?: unknown;
};

export type ValidSalaryInput = {
  company_name: string;
  role: string;
  level: Level;
  location: string;
  currency: Currency;
  experience_years: number;
  base_salary: number;
  bonus: number;
  stock: number;
  source: Source;
  confidence_score: number;
  is_verified: boolean;
};

type FieldErrors = Record<string, string[]>;

function pushError(errors: FieldErrors, field: string, message: string) {
  errors[field] = [...(errors[field] ?? []), message];
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : Number(value);
}

export function validateSalaryInput(input: IngestSalaryInput): {
  data?: ValidSalaryInput;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};
  const companyName = stringValue(input.company_name);
  const role = stringValue(input.role);
  const location = stringValue(input.location);
  const level = stringValue(input.level);
  const currency = stringValue(input.currency);
  const source = stringValue(input.source || Source.CONTRIBUTOR);
  const experienceYears = numberValue(input.experience_years);
  const baseSalary = numberValue(input.base_salary);
  const bonus = numberValue(input.bonus ?? 0);
  const stock = numberValue(input.stock ?? 0);
  const confidenceScore = numberValue(input.confidence_score ?? 0.75);

  if (companyName.length < 2) pushError(errors, "company_name", "Company name must be at least 2 characters.");
  if (role.length < 2) pushError(errors, "role", "Role must be at least 2 characters.");
  if (location.length < 2) pushError(errors, "location", "Location must be at least 2 characters.");
  if (!Object.values(Level).includes(level as Level)) pushError(errors, "level", "Level is not supported.");
  if (!Object.values(Currency).includes(currency as Currency)) pushError(errors, "currency", "Currency is not supported.");
  if (!Object.values(Source).includes(source as Source)) pushError(errors, "source", "Source is not supported.");
  if (!Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 60) {
    pushError(errors, "experience_years", "Experience must be between 0 and 60 years.");
  }
  for (const [field, value] of [
    ["base_salary", baseSalary],
    ["bonus", bonus],
    ["stock", stock]
  ] as const) {
    if (!Number.isInteger(value) || value < 0) pushError(errors, field, "Amount must be a non-negative integer.");
  }
  if (!Number.isFinite(confidenceScore) || confidenceScore < 0 || confidenceScore > 1) {
    pushError(errors, "confidence_score", "Confidence score must be between 0 and 1.");
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    data: {
      company_name: companyName,
      role,
      level: level as Level,
      location,
      currency: currency as Currency,
      experience_years: experienceYears,
      base_salary: baseSalary,
      bonus,
      stock,
      source: source as Source,
      confidence_score: confidenceScore,
      is_verified: Boolean(input.is_verified)
    }
  };
}
