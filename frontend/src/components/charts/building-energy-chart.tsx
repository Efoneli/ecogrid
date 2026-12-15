"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import type {
  BuildingTypeAnalytics,
} from "@/types/analytics";

import { ENERGY_COLORS } from "@/lib/constants";

export function BuildingEnergyChart({
  data,
}: {
  data: BuildingTypeAnalytics[];
}) {
  const chartData = data.map((item) => ({
    name:
      item.buildingType.charAt(0).toUpperCase() +
      item.buildingType.slice(1),

    demand: item.demandKwh,
    consumption: item.consumptionKwh,
  }));

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold">
        Building Energy Comparison
      </h2>

      <p className="mt-1 text-xs text-muted">
        Energy demand and consumption by building type
      </p>

      <div className="mt-6 h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              fontSize={12}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              fontSize={12}
              width={65}
            />

            <Tooltip />
            <Legend />

            <Bar
              dataKey="demand"
              name="Demand (kWh)"
              fill={ENERGY_COLORS.demand}
              radius={[5, 5, 0, 0]}
              maxBarSize={45}
            />

            <Bar
              dataKey="consumption"
              name="Consumption (kWh)"
              fill={ENERGY_COLORS.consumption}
              radius={[5, 5, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}