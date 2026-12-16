
import {
  BookOpen,
  TrendingUp,
  CalendarDays,
  FlaskConical,
  Info,
} from "lucide-react";

import type { ForecastValidation } from "../types";

export function ResearchInsights({
  data,
}: {
  data: ForecastValidation;
}) {
  const insights = [
    {
      icon: TrendingUp,
      title: "Predictive performance",
      description:
        `${data.lowest_test_rmse_model} achieved a ` +
        `${data.random_forest_rmse_improvement_over_weekly_naive_pct.toFixed(2)}% ` +
        "reduction in RMSE compared with the weekly " +
        "seasonal naive benchmark.",
    },
    {
      icon: CalendarDays,
      title: "Weekly seasonality",
      description:
        `Weekly demand autocorrelation was ` +
        `${data.weekly_demand_autocorrelation.toFixed(6)}, ` +
        "indicating highly recurring demand patterns " +
        "within the simulated community.",
    },
    {
      icon: FlaskConical,
      title: "Evaluation methodology",
      description:
        `The experiment evaluated ` +
        `${data.evaluated_predictions.toLocaleString()} ` +
        `predictions across ${data.test_windows} ` +
        "non-overlapping 24-hour test windows.",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-50 p-2.5">
          <BookOpen className="h-5 w-5 text-emerald-600" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Research Findings
          </h2>

          <p className="text-sm text-slate-500">
            Interpretation of the forecasting experiment
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {insights.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 p-4"
            >
              <Icon className="h-5 w-5 text-emerald-600" />

              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

        <div>
          <h3 className="text-sm font-semibold text-amber-900">
            Research limitations
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-amber-800">
            EcoGrid uses synthetic smart meter data.
            The reported performance demonstrates
            forecasting feasibility under simulated
            conditions, not verified real-world accuracy.
            Strong weekly regularity may contribute
            substantially to the observed results.
            External validation using real smart meter
            measurements is required.
          </p>
        </div>
      </div>
    </section>
  );
}
