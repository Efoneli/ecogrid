
"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import type {
  AnomalyDistributionResponse,
} from "../types";

import {
  SEVERITY_COLORS,
  BUILDING_COLORS,
} from "../utils";

export function AnomalyDistribution({
  data,
}: {
  data: AnomalyDistributionResponse;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Severity distribution
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Relative anomaly score classification
        </p>

        <div className="relative h-56">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>
              <Pie
                data={data.severity}
                dataKey="count"
                nameKey="name"
                innerRadius={63}
                outerRadius={87}
                paddingAngle={3}
                stroke="none"
              >
                {data.severity.map((item) => (
                  <Cell
                    key={item.name}
                    fill={
                      SEVERITY_COLORS[
                        item.name as keyof typeof SEVERITY_COLORS
                      ] ?? "#94a3b8"
                    }
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold text-slate-900">
              {data.totalDetections}
            </span>

            <span className="text-xs text-slate-500">
              Detections
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {data.severity.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 text-sm"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    SEVERITY_COLORS[
                      item.name as keyof typeof SEVERITY_COLORS
                    ],
                }}
              />

              <span className="capitalize text-slate-600">
                {item.name}
              </span>

              <span className="ml-auto font-medium text-slate-900">
                {item.count}
              </span>

              <span className="w-14 text-right text-xs text-slate-500">
                {item.percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Anomaly categories
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Dominant standardised deviations
        </p>

        <div className="mt-6 max-h-[320px] space-y-4 overflow-y-auto pr-1">
          {data.anomalyTypes.map((item) => (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  {item.name}
                </span>

                <span className="font-semibold text-slate-900">
                  {item.count}
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${item.percentage}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">
          Building distribution
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Detections across community sectors
        </p>

        <div className="mt-6 space-y-6">
          {data.buildingTypes.map((item) => (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm capitalize text-slate-600">
                  {item.name}
                </span>

                <span className="font-semibold text-slate-900">
                  {item.count}
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor:
                      BUILDING_COLORS[
                        item.name as keyof typeof BUILDING_COLORS
                      ] ?? "#94a3b8",
                  }}
                />
              </div>

              <p className="mt-1 text-right text-xs text-slate-500">
                {item.percentage.toFixed(1)}%
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
          Counts are not normalised by the number
          of buildings in each category.
        </p>
      </section>
    </div>
  );
}
