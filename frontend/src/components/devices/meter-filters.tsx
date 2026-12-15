"use client";

import { Search, RotateCcw } from "lucide-react";
import type { MeterFilters as Filters } from "@/types/devices";

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}

const selectClass =
  "rounded-lg border border-gray-200 bg-white " +
  "px-3 py-2.5 text-sm text-slate-700 outline-none " +
  "focus:border-emerald-500";

export function MeterFilters({
  filters,
  onChange,
  onReset,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-[220px] flex-1">
        <Search
          size={17}
          className="absolute left-3 top-1/2
            -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          placeholder="Search by meter ID or building..."
          value={filters.search}
          onChange={(e) =>
            onChange({
              ...filters,
              search: e.target.value,
            })
          }
          className="w-full rounded-lg border border-gray-200
            py-2.5 pl-10 pr-3 text-sm outline-none
            focus:border-emerald-500"
        />
      </div>

      <select
        aria-label="Building type"
        className={selectClass}
        value={filters.buildingType}
        onChange={(e) =>
          onChange({
            ...filters,
            buildingType:
              e.target.value as Filters["buildingType"],
          })
        }
      >
        <option value="all">All building types</option>
        <option value="household">Households</option>
        <option value="school">Schools</option>
        <option value="business">Businesses</option>
      </select>

      <select
        aria-label="Device status"
        className={selectClass}
        value={filters.status}
        onChange={(e) =>
          onChange({
            ...filters,
            status: e.target.value as Filters["status"],
          })
        }
      >
        <option value="all">All statuses</option>
        <option value="online">Online</option>
        <option value="offline">Offline</option>
        <option value="inactive">Inactive</option>
      </select>

      <select
        aria-label="Energy source"
        className={selectClass}
        value={filters.energySource}
        onChange={(e) =>
          onChange({
            ...filters,
            energySource:
              e.target.value as Filters["energySource"],
          })
        }
      >
        <option value="all">All energy sources</option>
        <option value="solar">Solar enabled</option>
        <option value="generator">Generator enabled</option>
      </select>

      <button
        onClick={onReset}
        className="inline-flex items-center gap-2
          rounded-lg border border-gray-200
          px-3 py-2.5 text-sm hover:bg-gray-50"
      >
        <RotateCcw size={15} />
        Reset
      </button>
    </div>
  );
}