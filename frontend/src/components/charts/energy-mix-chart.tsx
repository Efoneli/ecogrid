"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import type {
  EnergySourcesResponse,
} from "@/types/analytics";

import { ENERGY_COLORS } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";

const sourceColors: Record<string, string> = {
  Grid: ENERGY_COLORS.grid,
  Solar: ENERGY_COLORS.solar,
  Generator: ENERGY_COLORS.generator,
};

export function EnergyMixChart({
  data,
}: {
  data: EnergySourcesResponse;
}) {
  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold">
        Energy Sources
      </h2>

      <p className="mt-1 text-xs text-muted">
        Contribution to total energy consumption
      </p>

      <div className="relative mt-4 h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.sources}
              dataKey="energyKwh"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={72}
              outerRadius={100}
              paddingAngle={3}
              stroke="none"
            >
              {data.sources.map((source) => (
                <Cell
                  key={source.name}
                  fill={
                    sourceColors[source.name] ||
                    "#94a3b8"
                  }
                />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold">
            {formatNumber(
              data.totalConsumptionKwh
            )}
          </span>

          <span className="text-xs text-muted">
            Total kWh
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {data.sources.map((source) => (
          <div
            key={source.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor:
                    sourceColors[source.name] ||
                    "#94a3b8",
                }}
              />

              <div>
                <p className="text-sm font-medium">
                  {source.name}
                </p>

                <p className="text-xs text-muted">
                  {formatNumber(source.energyKwh)} kWh
                </p>
              </div>
            </div>

            <span className="text-sm font-semibold">
              {formatNumber(source.percentage)}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}