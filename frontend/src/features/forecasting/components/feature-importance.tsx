
import { BrainCircuit } from "lucide-react";

import type { ForecastFeatures } from "../types";

const FEATURE_LABELS: Record<string, string> = {
  lag_672: "Demand 7 days ago",
  lag_192: "Demand 48 hours ago",
  lag_96: "Demand 24 hours ago",
  lag_4: "Demand 1 hour ago",
  lag_1: "Demand 15 minutes ago",
  rolling_mean_4: "Previous hour average",
  rolling_mean_96: "Previous day average",
  rolling_std_96: "Previous day variability",
  hour: "Hour of day",
  hour_sin: "Daily cycle (sine)",
  hour_cos: "Daily cycle (cosine)",
  day_sin: "Weekly cycle (sine)",
  day_cos: "Weekly cycle (cosine)",
  day_of_week: "Day of week",
  is_weekend: "Weekend indicator",
};

export function FeatureImportance({
  data,
}: {
  data: ForecastFeatures;
}) {
  const dominant = data.dominantFeature;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-50 p-2.5">
          <BrainCircuit className="h-5 w-5 text-emerald-600" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Feature Importance
          </h2>

          <p className="text-xs text-slate-500">
            {data.totalFeatures} model input features
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
        <p className="text-xs font-medium text-emerald-700">
          Dominant predictive feature
        </p>

        <p className="mt-2 text-3xl font-semibold text-emerald-800">
          {dominant.importancePct.toFixed(2)}%
        </p>

        <p className="mt-1 text-sm text-emerald-700">
          {FEATURE_LABELS[dominant.feature] ??
            dominant.feature}
        </p>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-emerald-200">
          <div
            className="h-full rounded-full bg-emerald-600"
            style={{
              width: `${dominant.importancePct}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {data.features.slice(0, 8).map((feature) => (
          <div key={feature.feature}>
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-slate-600">
                {FEATURE_LABELS[feature.feature] ??
                  feature.feature}
              </span>

              <span className="font-medium text-slate-800">
                {feature.importancePct.toFixed(4)}%
              </span>
            </div>

            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${feature.importancePct}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="text-sm font-medium text-slate-800">
          Weekly demand autocorrelation
        </p>

        <p className="mt-1 text-2xl font-semibold text-slate-900">
          {data.weeklyDemandAutocorrelation.toFixed(6)}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          The simulation exhibits strong weekly seasonality.
          Feature importance measures model reliance and
          does not establish causality.
        </p>
      </div>
    </section>
  );
}
