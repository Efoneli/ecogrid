import {
  ShieldCheck,
  Activity,
  BatteryWarning,
  Info,
} from "lucide-react";

import type {
  AnalyticsSummaryResponse,
} from "@/types/analytics";

import { formatNumber } from "@/lib/utils";

export function GridReliability({
  summary,
}: {
  summary: AnalyticsSummaryResponse;
}) {
  const metrics = summary.metrics;

  const unmetPercentage =
    metrics.totalDemandKwh > 0
      ? (
          metrics.unmetDemandKwh /
          metrics.totalDemandKwh
        ) * 100
      : 0;

  const indicators = [
    {
      label: "Energy Reliability",
      value: metrics.energyReliability,
      description: "Proportion of energy demand supplied",
      icon: ShieldCheck,
      color: "text-emerald-600",
      bar: "bg-emerald-500",
    },
    {
      label: "Grid Availability",
      value: metrics.gridAvailability,
      description: "Proportion of readings with grid access",
      icon: Activity,
      color: "text-blue-600",
      bar: "bg-blue-500",
    },
    {
      label: "Unmet Energy Demand",
      value: unmetPercentage,
      description: "Proportion of energy demand not supplied",
      icon: BatteryWarning,
      color: "text-red-600",
      bar: "bg-red-500",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Grid Reliability & Energy Security
      </h2>

      <p className="mt-1 text-xs text-muted">
        Electricity availability and demand fulfillment
      </p>

      <div className="mt-6 space-y-6">
        {indicators.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon
                    size={18}
                    className={item.color}
                  />

                  <span className="text-sm font-medium">
                    {item.label}
                  </span>
                </div>

                <span
                  className={`font-semibold ${item.color}`}
                >
                  {formatNumber(item.value)}%
                </span>
              </div>

              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${item.bar}`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, item.value)
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-xs text-muted">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-blue-800">
        <Info size={17} className="shrink-0" />

        <p className="text-xs leading-relaxed">
          Grid availability and energy reliability
          measure different aspects of the energy
          system. Solar and backup generation can
          supply demand when the grid is unavailable.
        </p>
      </div>
    </section>
  );
}