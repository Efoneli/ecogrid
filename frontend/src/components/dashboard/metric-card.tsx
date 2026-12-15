import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  description?: string;
  icon: LucideIcon;
  variant?: "green" | "blue" | "amber" | "red";
}

const variants = {
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
};

export function MetricCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  variant = "green",
}: MetricCardProps) {
  return (
    <article className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">
          {title}
        </p>

        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            variants[variant]
          )}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight tabular-nums xl:text-3xl">
          {value}
        </h2>

        {unit && (
          <span className="text-sm font-medium text-muted">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {description}
        </p>
      )}
    </article>
  );
}