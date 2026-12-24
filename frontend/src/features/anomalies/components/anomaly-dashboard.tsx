
"use client";

import {
  useState,
  type ReactNode,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  ShieldAlert,
  Target,
  BrainCircuit,
  TrendingDown,
  RefreshCw,
  Info,
  AlertTriangle,
  Activity,
  Cpu,
  Database,
} from "lucide-react";

import {
  anomalyKeys,
  useAnomalySummary,
  useAnomalyTrends,
  useAnomalyDistribution,
  useAnomalyModels,
  useAnomalyEvaluation,
  useAnomalyDevices,
} from "../hooks";

import type {
  AnomalyFilters,
} from "../types";

import {
  formatNumber,
  formatPercent,
  formatDate,
} from "../utils";

import { AnomalyKpiCard } from "./anomaly-kpi-card";
import { AnomalyTrendsChart } from "./anomaly-trends-chart";
import { AnomalyDistribution } from "./anomaly-distribution";
import { AnomalyModelComparison } from "./anomaly-model-comparison";
import { AnomalyEvaluation } from "./anomaly-evaluation";
import { AnomalyDeviceRanking } from "./anomaly-device-ranking";
import { AnomalyRecordsTable } from "./anomaly-records-table";
import { AnomalyDetailPanel } from "./anomaly-detail-panel";

function SectionState({
  loading,
  error,
  retry,
  children,
}: {
  loading: boolean;
  error: boolean;
  retry: () => void;
  children: ReactNode;
}) {
  if (loading) {
    return (
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <AlertTriangle
          className="mx-auto text-amber-500"
          size={24}
        />

        <p className="mt-3 text-sm text-slate-600">
          Unable to load this section.
        </p>

        <button
          onClick={retry}
          className="mt-3 text-sm font-medium text-emerald-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

export function AnomalyDashboard() {
  const queryClient = useQueryClient();

  const [refreshing, setRefreshing] =
    useState(false);

  const [selectedAnomaly, setSelectedAnomaly] =
    useState<number | null>(null);

  const [filters, setFilters] =
    useState<AnomalyFilters>({
      page: 1,
      limit: 20,
    });

  const summary = useAnomalySummary();
  const trends = useAnomalyTrends();
  const distribution = useAnomalyDistribution();
  const models = useAnomalyModels();
  const evaluation = useAnomalyEvaluation();
  const devices = useAnomalyDevices();

  const data = summary.data;

  async function refreshAll() {
    setRefreshing(true);

    try {
      await queryClient.invalidateQueries({
        queryKey: anomalyKeys.all,
      });
    } finally {
      setRefreshing(false);
    }
  }

  function selectDevice(deviceId: string) {
    setFilters({
      page: 1,
      limit: filters.limit ?? 20,
      deviceId,
    });

    document
      .getElementById("anomaly-records")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldAlert size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Anomaly Detection
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Intelligent smart meter monitoring
                and statistical anomaly analysis
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={refreshAll}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
            }
          />

          Refresh data
        </button>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-emerald-700"
        />

        <div>
          <p className="text-sm font-medium text-emerald-900">
            Historical simulation analysis
          </p>

          <p className="mt-1 text-xs leading-relaxed text-emerald-800">
            {data
              ? `${data.model} · ${formatDate(data.analysisStart)} – ${formatDate(data.analysisEnd)}`
              : "Contextual anomaly detection research"}
            . Results are based on synthetic smart meter
            data and do not represent live fault detection.
          </p>
        </div>
      </div>

      <SectionState
        loading={summary.isLoading}
        error={summary.isError}
        retry={() => summary.refetch()}
      >
        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AnomalyKpiCard
                title="Detected anomalies"
                value={formatNumber(
                  data.totalDetectedAnomalies,
                )}
                description={`${formatNumber(data.totalReadings)} readings analysed`}
                icon={ShieldAlert}
              />

              <AnomalyKpiCard
                title="Model precision"
                value={formatPercent(
                  data.performance.precision,
                )}
                description="Precision on the test period"
                icon={Target}
              />

              <AnomalyKpiCard
                title="Detection F1-score"
                value={formatPercent(
                  data.performance.f1,
                )}
                description={`${data.improvements.f1RelativeImprovementPct.toFixed(2)}% improvement over original Isolation Forest`}
                icon={BrainCircuit}
                tone="blue"
              />

              <AnomalyKpiCard
                title="False-alarm reduction"
                value={`${data.improvements.falseAlarmReductionPct.toFixed(2)}%`}
                description="Compared with original Isolation Forest"
                icon={TrendingDown}
              />

              <AnomalyKpiCard
                title="High-severity detections"
                value={formatNumber(
                  data.severity.high,
                )}
                description="Relative statistical severity"
                icon={AlertTriangle}
                tone="red"
              />

              <AnomalyKpiCard
                title="Affected smart meters"
                value={formatNumber(
                  data.affectedDevices,
                )}
                description="Devices with at least one detection"
                icon={Cpu}
              />

              <AnomalyKpiCard
                title="Test recall"
                value={formatPercent(
                  data.performance.recall,
                )}
                description="Proportion of injected test anomalies detected"
                icon={Activity}
                tone="amber"
              />

              <AnomalyKpiCard
                title="ROC-AUC"
                value={formatPercent(
                  data.performance.rocAuc,
                )}
                description={`${data.featureCount} input features`}
                icon={Database}
                tone="blue"
              />
            </div>
          </>
        )}
      </SectionState>

      <SectionState
        loading={trends.isLoading}
        error={trends.isError}
        retry={() => trends.refetch()}
      >
        {trends.data && (
          <AnomalyTrendsChart data={trends.data} />
        )}
      </SectionState>

      <SectionState
        loading={distribution.isLoading}
        error={distribution.isError}
        retry={() => distribution.refetch()}
      >
        {distribution.data && (
          <AnomalyDistribution
            data={distribution.data}
          />
        )}
      </SectionState>

      <AnomalyRecordsTable
        filters={filters}
        onFiltersChange={setFilters}
        devices={devices.data?.data ?? []}
        categories={
          distribution.data?.anomalyTypes ?? []
        }
        onSelectAnomaly={setSelectedAnomaly}
      />

      <SectionState
        loading={devices.isLoading}
        error={devices.isError}
        retry={() => devices.refetch()}
      >
        {devices.data && (
          <AnomalyDeviceRanking
            data={devices.data}
            onSelectDevice={selectDevice}
          />
        )}
      </SectionState>

      <SectionState
        loading={models.isLoading}
        error={models.isError}
        retry={() => models.refetch()}
      >
        {models.data && (
          <AnomalyModelComparison
            data={models.data}
          />
        )}
      </SectionState>

      <SectionState
        loading={evaluation.isLoading}
        error={evaluation.isError}
        retry={() => evaluation.refetch()}
      >
        {evaluation.data && (
          <AnomalyEvaluation
            data={evaluation.data}
          />
        )}
      </SectionState>

      {data && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            Research methodology and limitations
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Original dataset",
                value: data.originalDatasetReadings,
              },
              {
                label: "Analysed readings",
                value: data.totalReadings,
              },
              {
                label: "Warmup exclusions",
                value: data.excludedWarmupReadings,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-semibold text-slate-900">
                  {formatNumber(item.value)}
                </p>
              </div>
            ))}
          </div>

          <ul className="mt-5 space-y-3">
            {data.limitations.map((limitation) => (
              <li
                key={limitation}
                className="flex items-start gap-3 text-sm text-slate-600"
              >
                <Info
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                {limitation}
              </li>
            ))}
          </ul>
        </section>
      )}

      <AnomalyDetailPanel
        id={selectedAnomaly}
        onClose={() => setSelectedAnomaly(null)}
      />
    </div>
  );
}
