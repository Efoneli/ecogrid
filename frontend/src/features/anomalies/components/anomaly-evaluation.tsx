
"use client";

import { useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

import type {
  AnomalyEvaluationResponse,
} from "../types";

import {
  formatNumber,
  formatPercent,
} from "../utils";

export function AnomalyEvaluation({
  data,
}: {
  data: AnomalyEvaluationResponse;
}) {
  const [modelName, setModelName] =
    useState(data.selectedModel);

  const model =
    data.models.find(
      (item) => item.modelName === modelName,
    ) ?? data.models[0];

  if (!model) return null;

  const cm = model.test.confusion_matrix;

  const cells = [
    {
      label: "True negatives",
      value: cm.true_negative,
      style: "bg-emerald-100 text-emerald-800",
    },
    {
      label: "False positives",
      value: cm.false_positive,
      style: "bg-red-50 text-red-700",
    },
    {
      label: "False negatives",
      value: cm.false_negative,
      style: "bg-amber-50 text-amber-700",
    },
    {
      label: "True positives",
      value: cm.true_positive,
      style: "bg-emerald-50 text-emerald-700",
    },
  ];

  const chartData = model.thresholdSearch.map(
    (item) => ({
      quantile: item.quantile,
      f1: item.validation_f1 * 100,
    }),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-slate-900">
            Research evaluation
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Confusion matrix and threshold calibration
          </p>
        </div>

        <select
          value={modelName}
          onChange={(event) =>
            setModelName(event.target.value)
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
        >
          {data.models.map((item) => (
            <option
              key={item.modelName}
              value={item.modelName}
            >
              {item.modelName}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h3 className="mb-4 text-sm font-semibold text-slate-700">
            Test confusion matrix
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {cells.map((cell) => (
              <div
                key={cell.label}
                className={`flex min-h-28 flex-col items-center justify-center rounded-xl p-4 ${cell.style}`}
              >
                <span className="text-2xl font-semibold">
                  {formatNumber(cell.value)}
                </span>

                <span className="mt-2 text-center text-xs">
                  {cell.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-4">
            {[
              ["Precision", model.test.precision],
              ["Recall", model.test.recall],
              ["F1-score", model.test.f1],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <p className="text-xs text-slate-500">
                  {label}
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {formatPercent(Number(value))}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-slate-700">
            Validation threshold optimisation
          </h3>

          <div className="h-[270px]">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  type="number"
                  dataKey="quantile"
                  domain={[0.95, 1]}
                  tickFormatter={(value) =>
                    `${(value * 100).toFixed(1)}%`
                  }
                  tick={{ fontSize: 10 }}
                />

                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(value) =>
                    `${value}%`
                  }
                  tick={{ fontSize: 10 }}
                />

                <Tooltip />

                <ReferenceLine
                  x={model.thresholdQuantile}
                  stroke="#d97706"
                  strokeDasharray="4 4"
                />

                <Line
                  type="linear"
                  dataKey="f1"
                  name="Validation F1 (%)"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-slate-500">
            Selected quantile:{" "}
            {(model.thresholdQuantile * 100).toFixed(1)}%
            {" · "}
            Threshold: {model.threshold.toFixed(6)}
          </p>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-sm font-semibold text-slate-700">
          Selected detector input features
        </h3>

        <div className="mt-3 flex flex-wrap gap-2">
          {data.features.map((feature) => (
            <span
              key={feature}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
            >
              {feature.replaceAll("_", " ")}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
