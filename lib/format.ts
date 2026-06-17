import type { Currency } from "@prisma/client";

export const currencySymbols: Record<Currency, string> = {
  INR: "Rs ",
  USD: "$",
  GBP: "GBP ",
  EUR: "EUR "
};

export const conversionRates: Record<Currency, number> = {
  INR: 1,
  USD: 83,
  GBP: 105,
  EUR: 90
};

export function convertAmount(amount: number, from: Currency, to: Currency) {
  return Math.round((amount * conversionRates[from]) / conversionRates[to]);
}

export function formatMoney(amount: number, currency: Currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatCompactMoney(amount: number, currency: Currency) {
  const converted = amount;

  if (currency === "INR") {
    if (converted >= 10000000) return `${currencySymbols[currency]}${(converted / 10000000).toFixed(1)}Cr`;
    if (converted >= 100000) return `${currencySymbols[currency]}${(converted / 100000).toFixed(1)}L`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1
  }).format(converted);
}

export function median(values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
}

export function average(values: number[]) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function percent(value: number) {
  return `${Math.round(value)}%`;
}
