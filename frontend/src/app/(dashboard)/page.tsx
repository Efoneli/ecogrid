"use client";

import { useState } from "react";

import {
  Zap,
  Leaf,
  ShieldCheck,
  Gauge,
  TrendingUp,
  Sun,
  TriangleAlert,
  BatteryCharging,
  House,
  School,
  Building2,
  Info,
} from "lucide-react";

import {
  useDashboardSummary,
} from "@/features/dashboard/use-dashboard";

import {
  useEnergySources,
  useBuildingTypes,
} from "@/features/analytics/use-analytics";

import {
  MetricCard,
} from "@/components/dashboard/metric-card";

import {
  PeriodSelector,
} from "@/components/dashboard/period-selector";

import {
  EnergyMixChart,
} from "@/components/charts/energy-mix-chart";

import {
  BuildingEnergyChart,
} from "@/components/charts/building-energy-chart";

import {
  LoadingState,
} from "@/components/ui/loading-state";

import {
  ErrorState,
} from "@/components/ui/error-state";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

import type {
  DashboardPeriod,
} from "@/types/dashboard";

const buildingIcons = {
  household: House,
  school: School,
  business: Building2,
};

export default function OverviewPage() {
  const [period, setPeriod] =
    useState<DashboardPeriod>("24h");

  const summary = useDashboardSummary(period);
  const sources = useEnergySources(period);
  const buildings = useBuildingTypes(period);

  const queries = [
    summary,
    sources,
    buildings,
  ];

  if (queries.some((query) => query.isPending)) {
    return <LoadingState />;
  }

  if (
    queries.some((query) => query.isError) ||
    !summary.data ||
    !sources.data ||
    !buildings.data
  ) {
    return (
      <ErrorState
        message="Unable to retrieve community energy data. Ensure the EcoGrid backend is running."
        onRetry={() => {
          summary.refetch();
          sources.refetch();
          buildings.refetch();
        }}
      />
    );
  }

  const metrics = summary.data.metrics;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Community Overview
          </h1>

          <p className="mt-1 text-sm text-muted">
            Monitor energy performance across the
            EcoGrid Abuja Demo Community.
          </p>
        </div>

        <PeriodSelector
          value={period}
          onChange={setPeriod}
        />
      </div>

      {/* Research data notice */}
      <div className="flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
        <Info
          size={18}
          className="mt-0.5 shrink-0"
        />

        <div>
          <p className="font-medium">
            Historical simulation data
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            {formatTimestamp(summary.data.periodStart)}
            {" — "}
            {formatTimestamp(summary.data.periodEnd)}
            {" · "}
            All measurements are synthetically
            generated for research purposes.
          </p>
        </div>
      </div>

      {/* Main KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Energy Consumption"
          value={formatNumber(
            metrics.totalConsumptionKwh
          )}
          unit="kWh"
          description="Total energy supplied"
          icon={Zap}
        />

        <MetricCard
          title="Renewable Share"
          value={formatNumber(
            metrics.renewableShare
          )}
          unit="%"
          description="Consumption supplied by solar"
          icon={Leaf}
        />

        <MetricCard
          title="Energy Reliability"
          value={formatNumber(
            metrics.energyReliability
          )}
          unit="%"
          description="Proportion of energy demand served"
          icon={ShieldCheck}
          variant="blue"
        />

        <MetricCard
          title="Reporting Devices"
          value={metrics.reportingDevices}
          description="Meters in the historical period"
          icon={Gauge}
          variant="blue"
        />

        <MetricCard
          title="Peak Demand"
          value={formatNumber(
            metrics.peakDemandKw
          )}
          unit="kW"
          description="Maximum community power demand"
          icon={TrendingUp}
          variant="amber"
        />

        <MetricCard
          title="Solar Generation"
          value={formatNumber(
            metrics.solarGenerationKwh
          )}
          unit="kWh"
          description="Total renewable energy generated"
          icon={Sun}
        />

        <MetricCard
          title="Unmet Demand"
          value={formatNumber(
            metrics.unmetDemandKwh
          )}
          unit="kWh"
          description="Energy demand not supplied"
          icon={BatteryCharging}
          variant="amber"
        />

        <MetricCard
          title="Synthetic Anomalies"
          value={metrics.syntheticAnomalies}
          description="Anomaly events injected into the dataset"
          icon={TriangleAlert}
          variant="red"
        />
      </div>

      {/* Energy charts */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BuildingEnergyChart
          data={buildings.data.data}
        />

        <EnergyMixChart
          data={sources.data}
        />
      </div>

      {/* Community infrastructure */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold">
          Community Infrastructure
        </h2>

        <p className="mt-1 text-xs text-muted">
          Distribution of monitored building categories
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {buildings.data.data.map((building) => {
            const Icon =
              buildingIcons[building.buildingType];

            return (
              <div
                key={building.buildingType}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-3 text-primary">
                    <Icon size={22} />
                  </div>

                  <div>
                    <p className="text-sm capitalize text-muted">
                      {building.buildingType}
                    </p>

                    <h3 className="text-2xl font-bold">
                      {building.buildingCount}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  <div className="flex justify-between gap-2 text-xs">
                    <span className="text-muted">
                      Consumption
                    </span>

                    <span className="font-semibold">
                      {formatNumber(
                        building.consumptionKwh
                      )} kWh
                    </span>
                  </div>

                  <div className="flex justify-between gap-2 text-xs">
                    <span className="text-muted">
                      Renewable share
                    </span>

                    <span className="font-semibold text-primary">
                      {formatNumber(
                        building.renewableShare
                      )}%
                    </span>
                  </div>

                  <div className="flex justify-between gap-2 text-xs">
                    <span className="text-muted">
                      Reliability
                    </span>

                    <span className="font-semibold">
                      {formatNumber(
                        building.energyReliability
                      )}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Solar utilization */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold">
          Solar Energy Utilization
        </h2>

        <p className="mt-1 text-xs text-muted">
          How effectively generated solar energy
          is consumed within the community.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted">
              Generated
            </p>

            <p className="mt-2 text-xl font-bold">
              {formatNumber(
                sources.data.solarUtilization.generatedKwh
              )} kWh
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Utilized
            </p>

            <p className="mt-2 text-xl font-bold text-primary">
              {formatNumber(
                sources.data.solarUtilization.usedKwh
              )} kWh
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Unused
            </p>

            <p className="mt-2 text-xl font-bold text-amber-600">
              {formatNumber(
                sources.data.solarUtilization.unusedKwh
              )} kWh
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-between text-sm">
          <span className="text-muted">
            Utilization rate
          </span>

          <span className="font-semibold text-primary">
            {formatNumber(
              sources.data.solarUtilization.utilizationRate
            )}%
          </span>
        </div>

        <div className="mt-2 h-3 overflow-hidden rounded-full bg-emerald-50">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{
              width: `${Math.max(
                0,
                Math.min(
                  100,
                  sources.data.solarUtilization.utilizationRate
                )
              )}%`,
            }}
          />
        </div>
      </section>
    </div>
  );
}