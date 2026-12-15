import {
  Zap,
  Leaf,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Plug,
} from "lucide-react";

import type { MeterEnergySummary } from "@/types/devices";

export function MeterEnergyPerformance({
  summary,
}: {
  summary: MeterEnergySummary;
}) {
  const metrics = [
    {
      label: "Energy Consumption",
      value: summary.totalConsumptionKwh,
      unit: "kWh",
      icon: Zap,
      color: "text-emerald-600",
    },
    {
      label: "Renewable Share",
      value: summary.renewableShare,
      unit: "%",
      icon: Leaf,
      color: "text-emerald-600",
    },
    {
      label: "Energy Reliability",
      value: summary.energyReliability,
      unit: "%",
      icon: ShieldCheck,
      color: "text-blue-600",
    },
    {
      label: "Unmet Demand",
      value: summary.totalUnmetDemandKwh,
      unit: "kWh",
      icon: AlertTriangle,
      color: "text-amber-600",
    },
    {
      label: "Peak Demand",
      value: summary.peakDemandKw,
      unit: "kW",
      icon: TrendingUp,
      color: "text-purple-600",
    },
    {
      label: "Grid Availability",
      value: summary.gridAvailability,
      unit: "%",
      icon: Plug,
      color: "text-blue-600",
    },
  ];

  const sources = [
    {
      label: "Grid Energy",
      value: summary.totalGridEnergyKwh,
      color: "bg-blue-600",
    },
    {
      label: "Solar Energy",
      value: summary.totalSolarUsedKwh,
      color: "bg-emerald-500",
    },
    {
      label: "Generator Energy",
      value: summary.totalGeneratorEnergyKwh,
      color: "bg-amber-500",
    },
  ];

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-[#10372c]">
          Energy Performance
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Calculated from the selected measurement records.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-xl border border-gray-200
                bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-slate-500">
                  {metric.label}
                </p>

                <Icon size={21} className={metric.color} />
              </div>

              <p className="mt-4 text-2xl font-bold text-[#10372c]">
                {metric.value?.toFixed(2) ?? "—"}{" "}
                <span className="text-xs font-normal text-slate-500">
                  {metric.unit}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-[#10372c]">
          Energy Source Breakdown
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Contribution of each energy source to consumption.
        </p>

        <div className="mt-6 space-y-5">
          {sources.map((source) => {
            const percentage =
              summary.totalConsumptionKwh > 0
                ? (source.value /
                    summary.totalConsumptionKwh) *
                  100
                : 0;

            return (
              <div key={source.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{source.label}</span>

                  <span className="font-medium">
                    {source.value.toFixed(2)} kWh ·{" "}
                    {percentage.toFixed(1)}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${source.color}`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, percentage)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}