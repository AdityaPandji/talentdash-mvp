import Link from "next/link";
import type { Currency } from "@prisma/client";

const currencies: Currency[] = ["INR", "USD", "GBP", "EUR"];

export function CurrencyToggle({ current, params }: { current: Currency; params: Record<string, string | undefined> }) {
  return (
    <div className="inline-flex border border-neutral-200 bg-white p-1">
      {currencies.map((currency) => {
        const next = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value) next.set(key, value);
        });
        next.set("displayCurrency", currency);
        return (
          <Link
            key={currency}
            href={`/salaries?${next.toString()}`}
            className={`rounded px-3 py-1.5 text-sm font-semibold ${
              current === currency ? "bg-neutral-950 text-white" : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            {currency}
          </Link>
        );
      })}
    </div>
  );
}
