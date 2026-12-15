import {
  Sun,
  Zap,
  Battery,
  Info,
} from "lucide-react";

import { formatNumber } from "@/lib/utils";

import type {
  SolarUtilization as SolarUtilizationData,
} from "@/types/analytics";

export function SolarUtilization({
  data,
}: {
  data: SolarUtilizationData;
}) {
  const utilizationRate = Math.min(
    100,
    Math.max(0, data.utilizationRate)
  );

  const metrics = [
    {
      label: "Solar Generated",
      value: data.generatedKwh,
      icon: Sun,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Solar Utilized",
      value: data.usedKwh,
      icon: Zap,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Unused Solar Energy",
      value: data.unusedKwh,
      icon: Battery,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Solar Energy Utilization
      </h2>

      <p className="mt-1 text-xs text-muted">
        Renewable generation and utilization performance
      </p>

      <div className="mt-6 space-y-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="flex items-center gap-4 rounded-lg border border-border p-4"
            >
              <div
                className={`rounded-lg p-3 ${metric.background} ${metric.color}`}
              >
                <Icon size={21} />
              </div>

              <div>
                <p className="text-xs text-muted">
                  {metric.label}
                </p>

                <p className="mt-1 text-xl font-bold">
                  {formatNumber(metric.value)}
                  <span className="ml-1 text-xs font-normal text-muted">
                    kWh
                  </span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="flex justify-between text-sm">
          <span className="text-muted">
            Solar utilization rate
          </span>

          <span className="font-semibold text-emerald-600">
            {formatNumber(utilizationRate)}%
          </span>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{
              width: `${utilizationRate}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-emerald-800">
        <Info size={17} className="shrink-0" />

        <p className="text-xs leading-relaxed">
          Unused solar generation represents a potential
          opportunity for energy storage and demand
          shifting. Actual recoverable energy depends
          on storage capacity, efficiency and demand.
        </p>
      </div>
    </section>
  );
}