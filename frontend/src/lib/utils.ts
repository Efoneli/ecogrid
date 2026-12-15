import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(
  value: number | string,
  decimals = 2
): string {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "—";
  }

  return new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(numericValue);
}

export function formatEnergy(value: number) {
  return `${formatNumber(value)} kWh`;
}

export function formatPower(value: number) {
  return `${formatNumber(value)} kW`;
}

export function formatPercentage(value: number) {
  return `${formatNumber(value)}%`;
}

export function formatTimestamp(
  value: string | null
): string {
  if (!value) return "—";

  const normalized = value
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00");

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return "Invalid timestamp";
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}