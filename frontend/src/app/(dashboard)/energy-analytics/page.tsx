"use client";

import { useState } from "react";

import {
  CalendarDays,
  Info,
} from "lucide-react";

import {
  useEnergySources,
  useBuildingTypes,
  useEnergyTrends,
  useAnalyticsSummary,
} from "@/features/analytics/use-analytics";

import { AnalyticsMetrics } from
  "@/components/analytics/analytics-metrics";

import { ConsumptionTrends } from
  "@/components/analytics/consumption-trends";

import { EnergySourceChart } from
  "@/components/analytics/energy-source-chart";

import { SolarUtilization } from
  "@/components/analytics/solar-utilization";

import { BuildingComparison } from
  "@/components/analytics/building-comparison";

import { PeakDemandChart } from
  "@/components/analytics/peak-demand-chart";

import { GridReliability } from
  "@/components/analytics/grid-reliability";

import { ResearchInsights } from
  "@/components/analytics/research-insights";

import { ExportAnalytics } from
  "@/components/analytics/export-analytics";

import { LoadingState } from
  "@/components/ui/loading-state";

import { ErrorState } from
  "@/components/ui/error-state";

import { formatTimestamp } from "@/lib/utils";

import type {
  AnalyticsPeriod,
} from "@/types/analytics";

export default function EnergyAnalyticsPage() {
  const [period, setPeriod] =
    useState<AnalyticsPeriod>("24h");

  const sources = useEnergySources(period);
  const buildings = useBuildingTypes(period);
  const trends = useEnergyTrends(period);
  const summary = useAnalyticsSummary(period);

  const refreshAll = async () => {
    await Promise.all([
      sources.refetch(),
      buildings.refetch(),
      trends.refetch(),
      summary.refetch(),
    ]);
  };

  if (
    sources.isPending ||
    buildings.isPending ||
    trends.isPending ||
    summary.isPending
  ) {
    return <LoadingState />;
  }

  if (
    !sources.data ||
    !buildings.data ||
    !trends.data ||
    !summary.data
  ) {
    return (
      <ErrorState
        message="Unable to retrieve historical energy analytics."
        onRetry={() => {
          void refreshAll();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Energy Analytics
          </h1>

          <p className="mt-1 text-sm text-muted">
            Explore historical energy performance
            across the EcoGrid community.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2.5">
            <CalendarDays
              size={17}
              className="text-muted"
            />

            <select
              value={period}
              onChange={(event) =>
                setPeriod(
                  event.target.value as AnalyticsPeriod
                )
              }
              aria-label="Select analysis period"
              className="bg-transparent text-sm font-medium outline-none"
            >
              <option value="24h">
                Last 24 hours
              </option>

              <option value="7d">
                Last 7 days
              </option>

              <option value="30d">
                Last 30 days
              </option>

              <option value="90d">
                Last 90 days
              </option>
            </select>
          </div>

          <ExportAnalytics
            analytics={trends.data}
          />
        </div>
      </div>

      {/* Historical data disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-emerald-800">
        <Info size={19} className="shrink-0" />

        <div>
          <p className="text-sm font-medium">
            Historical Simulation Analytics
          </p>

          <p className="mt-1 text-xs">
            {formatTimestamp(
              summary.data.periodStart
            )}

            {" — "}

            {formatTimestamp(
              summary.data.periodEnd
            )}
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            All measurements are synthetic and
            represent a hypothetical Abuja community.
          </p>
        </div>
      </div>

      {/* Summary metrics */}
      <AnalyticsMetrics
        summary={summary.data}
      />

      {/* Historical trends */}
      <ConsumptionTrends
        analytics={trends.data}
      />

      {/* Energy distribution and solar */}
      <div className="grid gap-5 xl:grid-cols-2">
        <EnergySourceChart
          analytics={sources.data}
        />

        <SolarUtilization
          data={sources.data.solarUtilization}
        />
      </div>

      {/* Demand and reliability */}
      <div className="grid gap-5 xl:grid-cols-2">
        <PeakDemandChart
          analytics={trends.data}
        />

        <GridReliability
          summary={summary.data}
        />
      </div>

      {/* Building analytics */}
      <BuildingComparison
        analytics={buildings.data}
      />

      {/* Research observations */}
      <ResearchInsights
        summary={summary.data}
        sources={sources.data}
        buildings={buildings.data}
      />

      <p className="text-center text-xs text-muted">
        EcoGrid Research Prototype · Historical
        synthetic energy analytics
      </p>
    </div>
  );
}