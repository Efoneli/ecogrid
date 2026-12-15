"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { formatNumber } from "@/lib/utils";

import type {
  EnergySourcesResponse,
} from "@/types/analytics";

const SOURCE_COLORS: Record<string, string> = {
  Grid: "#2563eb",
  Solar: "#10b981",
  Generator: "#f59e0b",
};

interface EnergySourceChartProps {
  analytics: EnergySourcesResponse;
}

export function EnergySourceChart({
  analytics,
}: EnergySourceChartProps) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Energy Source Distribution
      </h2>

      <p className="mt-1 text-xs text-muted">
        Contribution of each energy source to total
        community consumption
      </p>

      <div className="relative mt-4 h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={analytics.sources}
              dataKey="energyKwh"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={78}
              outerRadius={110}
              paddingAngle={2}
              stroke="none"
            >
              {analytics.sources.map((source) => (
                <Cell
                  key={source.name}
                  fill={
                    SOURCE_COLORS[source.name] ??
                    "#94a3b8"
                  }
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value) =>
                `${formatNumber(Number(value))} kWh`
              }
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold">
            {formatNumber(
              analytics.totalConsumptionKwh
            )}
          </p>

          <p className="mt-1 text-xs text-muted">
            Total kWh
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {analytics.sources.map((source) => (
          <div
            key={source.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor:
                    SOURCE_COLORS[source.name] ??
                    "#94a3b8",
                }}
              />

              <div>
                <p className="text-sm font-medium">
                  {source.name}
                </p>

                <p className="text-xs text-muted">
                  {source.renewable
                    ? "Renewable"
                    : "Non-renewable"}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm font-semibold">
                {formatNumber(source.energyKwh)} kWh
              </p>

              <p className="text-xs text-muted">
                {formatNumber(source.percentage)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}