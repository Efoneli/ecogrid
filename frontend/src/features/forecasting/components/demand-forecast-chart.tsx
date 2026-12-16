
"use client";

import { useMemo } from "react";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ForecastPredictions } from "../types";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function DemandForecastChart({
  data,
}: {
  data: ForecastPredictions;
}) {
  const chartData = useMemo(() => {
    return [
      ...data.historical.map((point) => ({
        timestamp: new Date(point.timestamp).getTime(),
        historical: point.demandKw,
        predicted: null as number | null,
      })),

      ...data.forecast.map((point) => ({
        timestamp: new Date(point.timestamp).getTime(),
        historical: null as number | null,
        predicted: point.predictedDemandKw,
      })),
    ].sort((a, b) => a.timestamp - b.timestamp);
  }, [data]);

  const forecastStart = new Date(
    data.forecastStart,
  ).getTime();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Community Demand Forecast
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Historical demand and predicted electricity
            demand for the next 24 simulated hours.
          </p>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          {data.model}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-5 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
          Historical demand
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Predicted demand
        </div>
      </div>

      <div className="mt-5 h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{
              top: 20,
              right: 15,
              left: 0,
              bottom: 10,
            }}
          >
            <defs>
              <linearGradient
                id="forecastGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#10b981"
                  stopOpacity={0.2}
                />

                <stop
                  offset="100%"
                  stopColor="#10b981"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(value) =>
                timeFormatter.format(new Date(value))
              }
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              minTickGap={35}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              unit=" kW"
              width={65}
              domain={[0, "auto"]}
            />

            <Tooltip
              labelFormatter={(value) =>
                `${dateFormatter.format(
                  new Date(Number(value)),
                )} WAT`
              }
              contentStyle={{
                borderRadius: 12,
                borderColor: "#e2e8f0",
                fontSize: 12,
              }}
            />

            <ReferenceLine
              x={forecastStart}
              stroke="#059669"
              strokeDasharray="5 5"
              label={{
                value: "Forecast begins",
                position: "insideTopRight",
                fill: "#059669",
                fontSize: 11,
              }}
            />

            <Line
              type="monotone"
              dataKey="historical"
              name="Historical demand (kW)"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="predicted"
              name="Predicted demand (kW)"
              stroke="#059669"
              strokeWidth={2.5}
              strokeDasharray="6 3"
              fill="url(#forecastGradient)"
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span>
          Historical points: {data.totalHistoricalPoints}
        </span>

        <span>
          Forecast points: {data.totalForecastPoints}
        </span>

        <span>Timezone: WAT (UTC+1)</span>
      </div>
    </section>
  );
}
