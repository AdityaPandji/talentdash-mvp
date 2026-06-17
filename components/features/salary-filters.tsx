import type { Currency, Level } from "@prisma/client";
import { allowedCurrencies, allowedLevels } from "@/lib/salary-query";

export function SalaryFilters({ params }: { params: Record<string, string | undefined> }) {
  return (
    <form action="/salaries" className="grid gap-3 border border-neutral-200 bg-white p-4 md:grid-cols-6">
      <input name="company" placeholder="Company" defaultValue={params.company} className="border border-neutral-300 px-3 py-2" />
      <input name="role" placeholder="Role" defaultValue={params.role} className="border border-neutral-300 px-3 py-2" />
      <input name="location" placeholder="Location" defaultValue={params.location} className="border border-neutral-300 px-3 py-2" />
      <select name="level" defaultValue={params.level ?? ""} className="border border-neutral-300 px-3 py-2">
        <option value="">All levels</option>
        {allowedLevels.map((level) => (
          <option key={level} value={level}>
            {(level as Level).replace("_", " ")}
          </option>
        ))}
      </select>
      <select name="currency" defaultValue={params.currency ?? ""} className="border border-neutral-300 px-3 py-2">
        <option value="">All pay currencies</option>
        {allowedCurrencies.map((currency) => (
          <option key={currency} value={currency}>
            {currency as Currency}
          </option>
        ))}
      </select>
      <input type="hidden" name="displayCurrency" value={params.displayCurrency ?? "INR"} />
      <button className="bg-neutral-950 px-4 py-2 font-semibold text-white hover:bg-neutral-800">Apply</button>
    </form>
  );
}
