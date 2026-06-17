import Link from "next/link";
import type { Currency } from "@prisma/client";
import { convertAmount, formatCompactMoney } from "@/lib/format";
import type { SalaryWithCompany } from "@/types/salary";
import { LevelBadge } from "@/components/ui/level-badge";

export function SalaryTable({
  records,
  displayCurrency,
  sortable = true,
  params = {}
}: {
  records: SalaryWithCompany[];
  displayCurrency: Currency;
  sortable?: boolean;
  params?: Record<string, string | undefined>;
}) {
  function sortHref(sort: string) {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) next.set(key, value);
    });
    const currentSort = params.sort ?? "submitted_at";
    const currentOrder = params.order ?? "desc";
    next.set("sort", sort);
    next.set("order", currentSort === sort && currentOrder === "desc" ? "asc" : "desc");
    return `/salaries?${next.toString()}`;
  }

  const headers = [
    ["company", "Company"],
    ["role", "Role"],
    ["level", "Level"],
    ["location", "Location"],
    ["experience_years", "Experience"],
    ["base_salary", "Base Salary"],
    ["stock", "Stock"],
    ["total_compensation", "Total Compensation"]
  ];

  if (records.length === 0) {
    return (
      <div className="border border-neutral-200 bg-white p-10 text-center">
        <h2 className="text-lg font-semibold text-neutral-950">No salary records found</h2>
        <p className="mt-2 text-sm text-neutral-500">Try changing the company, role, location, or level filters.</p>
        <Link href="/salaries" className="mt-4 inline-flex border border-neutral-300 px-4 py-2 font-semibold text-neutral-800 hover:bg-neutral-100">
          Reset salary search
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-neutral-200 bg-white">
      <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
        <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-[0] text-neutral-500">
          <tr>
            {headers.map(([key, label]) => (
              <th key={key} className="whitespace-nowrap px-4 py-3">
                {sortable ? (
                  <Link className="hover:text-neutral-950" href={sortHref(key)}>
                    {label}
                  </Link>
                ) : (
                  label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {records.map((salary) => (
            <tr key={salary.id} className="hover:bg-neutral-50">
              <td className="whitespace-nowrap px-4 py-3 font-medium text-neutral-950">
                <Link className="hover:underline" href={`/companies/${salary.company.slug}`}>
                  {salary.company.name}
                </Link>
              </td>
              <td className="min-w-48 px-4 py-3 text-neutral-700">{salary.role}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <LevelBadge level={salary.level} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{salary.location}</td>
              <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{salary.experience_years} yrs</td>
              <td className="whitespace-nowrap px-4 py-3 text-neutral-700">
                {formatCompactMoney(convertAmount(salary.base_salary, salary.currency, displayCurrency), displayCurrency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-neutral-700">
                {formatCompactMoney(convertAmount(salary.stock, salary.currency, displayCurrency), displayCurrency)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-neutral-950">
                {formatCompactMoney(convertAmount(salary.total_compensation, salary.currency, displayCurrency), displayCurrency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
