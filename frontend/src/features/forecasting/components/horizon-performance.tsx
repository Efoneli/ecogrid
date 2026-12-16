
"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ForecastEvaluation } from "../types";

export function HorizonPerformance({
  data,
}: {
  data: ForecastEvaluation;
}) {
  const chartData = Object.entries(data.horizonMetrics)
    .map(([horizon, metrics]) => ({
      horizon,
      hours: Number.parseInt(horizon, 10),
      ...metrics,
    }))
    .sort((a, b) => a.hours - b.hours);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        Forecast Horizon Performance
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Cumulative forecasting errors across different
        prediction horizons.
      </p>

      <div className="mt-6 h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="hours"
              type="number"
              ticks={[1, 6, 12, 24]}
              domain={[1, 24]}
              tickFormatter={(value) => `${value}h`}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              unit=" kW"
              width={65}
              tick={{ fontSize: 11 }}
              domain={[0, "auto"]}
            />

            <Tooltip
              labelFormatter={(value) =>
                `First ${value} hours`
              }
            />

            <Legend wrapperStyle={{ fontSize: 12 }} />

            <Line
              dataKey="rmse"
              name="RMSE"
              stroke="#059669"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />

            <Line
              dataKey="mae"
              name="MAE"
              stroke="#2563eb"
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        These are cumulative errors, not independent
        errors at individual forecast steps. Lower
        cumulative error at longer horizons does not
        necessarily imply better long-range accuracy.
      </p>
    </section>
  );
}
