"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type {
  BuildingTypesResponse,
} from "@/types/analytics";

import { formatNumber } from "@/lib/utils";

export function BuildingComparison({
  analytics,
}: {
  analytics: BuildingTypesResponse;
}) {
  const chartData = analytics.data.map((item) => ({
    ...item,

    name:
      item.buildingType.charAt(0).toUpperCase() +
      item.buildingType.slice(1),
  }));

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Energy Consumption by Building Type
      </h2>

      <p className="mt-1 text-xs text-muted">
        Comparative energy demand and consumption
        across community building categories
      </p>

      <div className="mt-6 h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) =>
                new Intl.NumberFormat("en", {
                  notation: "compact",
                }).format(value)
              }
            />

            <Tooltip
              formatter={(value) =>
                `${formatNumber(Number(value))} kWh`
              }
            />

            <Legend />

            <Bar
              dataKey="demandKwh"
              name="Energy Demand"
              fill="#2563eb"
              radius={[4, 4, 0, 0]}
            />

            <Bar
              dataKey="consumptionKwh"
              name="Energy Consumption"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-b border-border text-xs text-muted">
            <tr>
              <th className="py-3 pr-4">
                Building Type
              </th>
              <th className="py-3 pr-4">
                Buildings
              </th>
              <th className="py-3 pr-4">
                Avg. Consumption
              </th>
              <th className="py-3 pr-4">
                Renewable Share
              </th>
              <th className="py-3">
                Reliability
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {chartData.map((item) => (
              <tr key={item.buildingType}>
                <td className="py-4 pr-4 font-medium">
                  {item.name}
                </td>

                <td className="py-4 pr-4">
                  {item.buildingCount}
                </td>

                <td className="py-4 pr-4">
                  {formatNumber(
                    item.averageConsumptionPerBuildingKwh
                  )} kWh
                </td>

                <td className="py-4 pr-4 text-emerald-600">
                  {formatNumber(item.renewableShare)}%
                </td>

                <td className="py-4">
                  {formatNumber(item.energyReliability)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}