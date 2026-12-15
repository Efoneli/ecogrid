"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import type {
  EnergyTrendsResponse,
} from "@/types/analytics";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

export function ConsumptionTrends({
  analytics,
}: {
  analytics: EnergyTrendsResponse;
}) {
  const formatAxis = (value: string) => {
    const date = new Date(value);

    if (analytics.period === "24h") {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    }

    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      day: "2-digit",
      month: "short",
      ...(analytics.period === "7d"
        ? {
            hour: "2-digit",
            minute: "2-digit",
          }
        : {}),
    }).format(date);
  };

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Historical Energy Trends
      </h2>

      <p className="mt-1 text-xs text-muted">
        Energy demand and consumption aggregated
        every {analytics.aggregation}
      </p>

      <div className="mt-6 h-[340px]">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart data={analytics.data}>
            <defs>
              <linearGradient
                id="consumptionGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#10b981"
                  stopOpacity={0.25}
                />

                <stop
                  offset="100%"
                  stopColor="#10b981"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="timestamp"
              tickFormatter={formatAxis}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit=" kWh"
            />

            <Tooltip
              labelFormatter={(value) =>
                formatTimestamp(String(value))
              }
              formatter={(value) =>
                `${formatNumber(Number(value))} kWh`
              }
            />

            <Legend />

            <Area
              type="linear"
              dataKey="demandKwh"
              name="Energy Demand"
              stroke="#2563eb"
              strokeWidth={2}
              strokeDasharray="5 4"
              fill="transparent"
            />

            <Area
              type="linear"
              dataKey="consumptionKwh"
              name="Energy Consumption"
              stroke="#059669"
              strokeWidth={2}
              fill="url(#consumptionGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 text-xs text-muted">
        The difference between demand and consumption
        represents unmet energy demand.
      </p>
    </section>
  );
}