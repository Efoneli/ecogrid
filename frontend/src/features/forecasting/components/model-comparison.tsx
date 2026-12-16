
"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import type { ForecastModels } from "../types";

type Horizon = "dayAhead" | "oneStepAhead";

export function ModelComparison({
  data,
}: {
  data: ForecastModels;
}) {
  const [horizon, setHorizon] =
    useState<Horizon>("dayAhead");

  const models = data[horizon];

  const maximumRmse = Math.max(
    ...models.map((model) => model.rmse),
    1,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Model Performance Comparison
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Held-out test results across forecasting models.
          </p>
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1">
          {(
            [
              ["dayAhead", "24 hours"],
              ["oneStepAhead", "15 minutes"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setHorizon(key)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                horizon === key
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {models.map((model) => (
          <div key={model.modelName}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-700">
                  {model.modelName}
                </span>

                {model.selected && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
              </div>

              <span className="text-sm font-semibold text-slate-900">
                {model.rmse.toFixed(4)} kW
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  model.selected
                    ? "bg-emerald-500"
                    : "bg-slate-400"
                }`}
                style={{
                  width: `${
                    (model.rmse / maximumRmse) * 100
                  }%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Root mean square error (RMSE). Lower is better.
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="p-3 font-medium">Model</th>
              <th className="p-3 font-medium">MAE</th>
              <th className="p-3 font-medium">RMSE</th>
              <th className="p-3 font-medium">MAPE</th>
              <th className="p-3 font-medium">R²</th>
            </tr>
          </thead>

          <tbody>
            {models.map((model) => (
              <tr
                key={model.modelName}
                className={`border-b border-slate-100 ${
                  model.selected ? "bg-emerald-50/50" : ""
                }`}
              >
                <td className="p-3 font-medium text-slate-800">
                  {model.modelName}
                </td>

                <td className="p-3">
                  {model.mae.toFixed(4)}
                </td>

                <td className="p-3">
                  {model.rmse.toFixed(4)}
                </td>

                <td className="p-3">
                  {model.mape.toFixed(2)}%
                </td>

                <td className="p-3">
                  {model.r2?.toFixed(4) ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
