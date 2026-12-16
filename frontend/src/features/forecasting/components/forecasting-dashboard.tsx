
"use client";

import {
  AlertCircle,
  BrainCircuit,
  CalendarDays,
  Clock3,
  RefreshCw,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

import {
  useForecastSummary,
  useForecastPredictions,
  useForecastModels,
  useForecastFeatures,
  useForecastEvaluation,
  useForecastValidation,
} from "../hooks";

import { ForecastKpiCard } from "./forecast-kpi-card";
import { DemandForecastChart } from "./demand-forecast-chart";
import { ModelComparison } from "./model-comparison";
import { FeatureImportance } from "./feature-importance";
import { BacktestChart } from "./backtest-chart";
import { HorizonPerformance } from "./horizon-performance";
import { ResearchInsights } from "./research-insights";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatNumber(value: number, digits = 2) {
  return value.toLocaleString("en-GB", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function SectionSkeleton({
  height = "h-80",
}: {
  height?: string;
}) {
  return (
    <div
      className={`${height} animate-pulse rounded-2xl border border-slate-200 bg-slate-100`}
    />
  );
}

function SectionError({
  retry,
}: {
  retry: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-center gap-2 text-sm text-red-700">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Unable to load forecasting data.
      </div>

      <button
        onClick={retry}
        className="text-sm font-semibold text-red-700 underline"
      >
        Retry
      </button>
    </div>
  );
}

export function ForecastingDashboard() {
  const summary = useForecastSummary();
  const predictions = useForecastPredictions();
  const models = useForecastModels();
  const features = useForecastFeatures();
  const evaluation = useForecastEvaluation(1);
  const validation = useForecastValidation();

  const queries = [
    summary,
    predictions,
    models,
    features,
    evaluation,
    validation,
  ];

  const isRefreshing = queries.some(
    (query) => query.isFetching,
  );

  function refreshAll() {
    queries.forEach((query) => {
      void query.refetch();
    });
  }

  const data = summary.data;

  return (
    <div className="space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600">
            <BrainCircuit className="h-4 w-4" />
            Predictive Intelligence
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Energy Demand Forecasting
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
            Machine learning-powered demand predictions
            for sustainable community energy planning.
          </p>
        </div>

        <button
          onClick={refreshAll}
          disabled={isRefreshing}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />

          Refresh data
        </button>
      </div>

      {/* Summary */}
      {summary.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <SectionSkeleton
              key={index}
              height="h-36"
            />
          ))}
        </div>
      ) : summary.isError ? (
        <SectionError
          retry={() => void summary.refetch()}
        />
      ) : data ? (
        <>
          {/* Simulation information */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm text-emerald-800">
              <span className="flex items-center gap-2 font-semibold">
                <BrainCircuit className="h-4 w-4" />
                {data.model}
              </span>

              <span className="flex items-center gap-2">
                <Clock3 className="h-4 w-4" />
                {data.forecastHorizonHours}-hour horizon
              </span>

              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />

                {dateFormatter.format(
                  new Date(data.forecastStart),
                )}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-emerald-700">
              Historical simulation-based forecast.
              Predictions are relative to the end of the
              research dataset, not the current date.
            </p>
          </div>

          {/* Main KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ForecastKpiCard
              title="Predicted Energy Demand"
              value={formatNumber(
                data.metrics.totalPredictedDemandKwh,
              )}
              unit="kWh"
              description="Total predicted demand over 24 hours"
              icon={Zap}
            />

            <ForecastKpiCard
              title="Predicted Peak Demand"
              value={formatNumber(
                data.metrics.peakPredictedDemandKw,
              )}
              unit="kW"
              description={`Expected at ${timeFormatter.format(
                new Date(
                  data.metrics.peakDemandTimestamp,
                ),
              )} WAT`}
              icon={TrendingUp}
            />

            <ForecastKpiCard
              title="Mean Absolute Error"
              value={formatNumber(
                data.metrics.mae,
                3,
              )}
              unit="kW"
              description="24-hour backtesting error"
              icon={Target}
            />

            <ForecastKpiCard
              title="Weekly Baseline Improvement"
              value={formatNumber(
                data.metrics.weeklyBaselineImprovementPct,
              )}
              unit="%"
              description="RMSE reduction against weekly naive"
              icon={BrainCircuit}
            />
          </div>

          {/* Secondary metrics */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Average demand",
                value: `${formatNumber(
                  data.metrics.averagePredictedDemandKw,
                )} kW`,
              },
              {
                label: "Minimum demand",
                value: `${formatNumber(
                  data.metrics.minimumPredictedDemandKw,
                )} kW`,
              },
              {
                label: "Test MAPE",
                value: `${formatNumber(
                  data.metrics.mape,
                  3,
                )}%`,
              },
              {
                label: "Test R²",
                value: data.metrics.r2.toFixed(4),
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-xs text-slate-500">
                  {metric.label}
                </p>

                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {/* Historical and forecast demand */}
      {predictions.isPending ? (
        <SectionSkeleton height="h-[440px]" />
      ) : predictions.isError ? (
        <SectionError
          retry={() => void predictions.refetch()}
        />
      ) : predictions.data ? (
        <DemandForecastChart data={predictions.data} />
      ) : null}

      {/* Model comparison */}
      {models.isPending ? (
        <SectionSkeleton />
      ) : models.isError ? (
        <SectionError
          retry={() => void models.refetch()}
        />
      ) : models.data ? (
        <ModelComparison data={models.data} />
      ) : null}

      {/* Model interpretability and horizon metrics */}
      <div className="grid gap-6 xl:grid-cols-2">
        {features.isPending ? (
          <SectionSkeleton />
        ) : features.isError ? (
          <SectionError
            retry={() => void features.refetch()}
          />
        ) : features.data ? (
          <FeatureImportance data={features.data} />
        ) : null}

        {evaluation.isPending ? (
          <SectionSkeleton />
        ) : evaluation.isError ? (
          <SectionError
            retry={() => void evaluation.refetch()}
          />
        ) : evaluation.data ? (
          <HorizonPerformance data={evaluation.data} />
        ) : null}
      </div>

      {/* Interactive backtesting */}
      <BacktestChart />

      {/* Research findings */}
      {validation.isPending ? (
        <SectionSkeleton height="h-48" />
      ) : validation.isError ? (
        <SectionError
          retry={() => void validation.refetch()}
        />
      ) : validation.data ? (
        <ResearchInsights data={validation.data} />
      ) : null}
    </div>
  );
}
