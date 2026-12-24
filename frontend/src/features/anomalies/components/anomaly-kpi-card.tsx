
import type { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  tone?: "green" | "amber" | "red" | "blue";
}

const tones = {
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  blue: "bg-blue-50 text-blue-600",
};

export function AnomalyKpiCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "green",
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`rounded-xl p-2.5 ${tones[tone]}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );
}
