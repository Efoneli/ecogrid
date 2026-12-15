"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type {
  EnergyTrendsResponse,
} from "@/types/analytics";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

export function PeakDemandChart({
  analytics,
}: {
  analytics: EnergyTrendsResponse;
}) {
  const peak = analytics.data.reduce<
    (typeof analytics.data)[number] | null
  >((highest, current) => {
    if (
      !highest ||
      current.peakDemandKw >
        highest.peakDemandKw
    ) {
      return current;
    }

    return highest;
  }, null);

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Peak Demand Analysis
      </h2>

      <p className="mt-1 text-xs text-muted">
        Maximum simultaneous community demand
        within each aggregation interval
      </p>

      <div className="mt-5">
        <p className="text-3xl font-bold text-amber-600">
          {peak
            ? formatNumber(peak.peakDemandKw)
            : "—"}

          <span className="ml-1 text-sm font-normal text-muted">
            kW
          </span>
        </p>

        <p className="mt-1 text-xs text-muted">
          Peak interval:{" "}
          {peak
            ? formatTimestamp(peak.timestamp)
            : "Unavailable"}
        </p>
      </div>

      <div className="mt-5 h-[260px]">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <LineChart data={analytics.data}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />

            <XAxis
              dataKey="timestamp"
              tick={{ fontSize: 10 }}
              tickFormatter={(value) =>
                new Intl.DateTimeFormat("en-GB", {
                  timeZone: "Africa/Lagos",
                  ...(analytics.period === "24h"
                    ? {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    : {
                        day: "2-digit",
                        month: "short",
                      }),
                }).format(new Date(value))
              }
              minTickGap={30}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              unit=" kW"
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              labelFormatter={(value) =>
                formatTimestamp(String(value))
              }
              formatter={(value) =>
                `${formatNumber(Number(value))} kW`
              }
            />

            <Line
              type="linear"
              dataKey="peakDemandKw"
              name="Peak Demand"
              stroke="#d97706"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}