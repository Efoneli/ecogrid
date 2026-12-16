
import type { LucideIcon } from "lucide-react";

interface ForecastKpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  description?: string;
  icon: LucideIcon;
}

export function ForecastKpiCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
}: ForecastKpiCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className="rounded-xl bg-emerald-50 p-2.5">
          <Icon className="h-5 w-5 text-emerald-600" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <span className="text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </span>

        {unit && (
          <span className="text-sm font-medium text-slate-500">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}
