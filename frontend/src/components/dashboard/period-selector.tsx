"use client";

import { CalendarDays } from "lucide-react";

import { PERIOD_OPTIONS } from "@/lib/constants";
import type { DashboardPeriod } from "@/types/dashboard";

interface PeriodSelectorProps {
  value: DashboardPeriod;
  onChange: (value: DashboardPeriod) => void;
}

export function PeriodSelector({
  value,
  onChange,
}: PeriodSelectorProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2.5">
      <CalendarDays
        size={17}
        className="text-muted"
      />

      <select
        aria-label="Historical analysis period"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value as DashboardPeriod
          )
        }
        className="bg-transparent text-sm font-medium outline-none"
      >
        {PERIOD_OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}