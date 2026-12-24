
"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import type {
  AnomalyTrendsResponse,
} from "../types";

export function AnomalyTrendsChart({
  data,
}: {
  data: AnomalyTrendsResponse;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="font-semibold text-slate-900">
          Anomaly detection trends
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Daily injected anomalies and model detections
          across {data.count} days.
        </p>
      </div>

      <div className="h-[340px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.data}>
            <defs>
              <linearGradient
                id="anomalyDetectedGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#059669"
                  stopOpacity={0.22}
                />
                <stop
                  offset="100%"
                  stopColor="#059669"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="date"
              tickFormatter={(value) =>
                String(value).slice(5)
              }
              minTickGap={30}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: 12,
                borderColor: "#e2e8f0",
              }}
            />

            <Legend />

            <Area
              type="monotone"
              dataKey="detectedAnomalies"
              name="Model detections"
              stroke="#059669"
              strokeWidth={2}
              fill="url(#anomalyDetectedGradient)"
            />

            <Line
              type="monotone"
              dataKey="injectedAnomalies"
              name="Injected anomalies"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 4"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Model detections include both true and false
        positives. Daily counts are not daily recall.
      </p>
    </section>
  );
}
