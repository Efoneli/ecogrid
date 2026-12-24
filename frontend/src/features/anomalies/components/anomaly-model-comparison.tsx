
"use client";

import { useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import type {
  AnomalyModelsResponse,
} from "../types";

import { formatPercent } from "../utils";

type Metric =
  | "f1"
  | "precision"
  | "recall"
  | "rocAuc"
  | "validationF1";

const metrics: {
  key: Metric;
  label: string;
}[] = [
  { key: "f1", label: "Test F1" },
  { key: "precision", label: "Precision" },
  { key: "recall", label: "Recall" },
  { key: "rocAuc", label: "ROC-AUC" },
  {
    key: "validationF1",
    label: "Validation F1",
  },
];

export function AnomalyModelComparison({
  data,
}: {
  data: AnomalyModelsResponse;
}) {
  const [metric, setMetric] =
    useState<Metric>("f1");

  const chartData = data.models.map((model) => ({
    name: model.modelName,
    score: (model[metric] ?? 0) * 100,
    selected: model.selected,
  }));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold text-slate-900">
            Model performance comparison
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Four evaluated anomaly detection models
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {metrics.map((item) => (
            <button
              key={item.key}
              onClick={() => setMetric(item.key)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                metric === item.key
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ left: 10, right: 20 }}
          >
            <CartesianGrid
              horizontal={false}
              strokeDasharray="3 3"
              stroke="#e2e8f0"
            />

            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={150}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip />

            <Bar
              dataKey="score"
              name="Score (%)"
              radius={[0, 5, 5, 0]}
              barSize={25}
            >
              {chartData.map((item) => (
                <Cell
                  key={item.name}
                  fill={
                    item.selected
                      ? "#059669"
                      : "#94a3b8"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              {[
                "Model",
                "Precision",
                "Recall",
                "Test F1",
                "Validation F1",
                "ROC-AUC",
                "False alarms",
              ].map((label) => (
                <th
                  key={label}
                  className="px-4 py-3 font-medium"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.models.map((model) => (
              <tr
                key={model.modelName}
                className="border-b border-slate-100 last:border-0"
              >
                <td className="px-4 py-4 font-medium text-slate-800">
                  {model.modelName}

                  {model.selected && (
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-1 text-[10px] text-emerald-700">
                      Selected
                    </span>
                  )}
                </td>

                <td className="px-4 py-4">
                  {formatPercent(model.precision)}
                </td>

                <td className="px-4 py-4">
                  {formatPercent(model.recall)}
                </td>

                <td className="px-4 py-4">
                  {formatPercent(model.f1)}
                </td>

                <td className="px-4 py-4">
                  {formatPercent(model.validationF1)}
                </td>

                <td className="px-4 py-4">
                  {formatPercent(model.rocAuc)}
                </td>

                <td className="px-4 py-4">
                  {model.confusionMatrix.falsePositive}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Model selection is based on validation F1.
        Contextual results are exploratory because the
        test period was previously inspected.
      </p>
    </section>
  );
}
