import {
  Activity,
  Zap,
  TrendingUp,
  BatteryWarning,
} from "lucide-react";

import { MetricCard } from
  "@/components/dashboard/metric-card";

import { formatNumber } from "@/lib/utils";

import type {
  AnalyticsSummaryResponse,
} from "@/types/analytics";

export function AnalyticsMetrics({
  summary,
}: {
  summary: AnalyticsSummaryResponse;
}) {
  const metrics = summary.metrics;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Energy Demand"
        value={formatNumber(
          metrics.totalDemandKwh
        )}
        unit="kWh"
        description="Total community energy required"
        icon={Activity}
        variant="blue"
      />

      <MetricCard
        title="Energy Consumption"
        value={formatNumber(
          metrics.totalConsumptionKwh
        )}
        unit="kWh"
        description="Total energy demand supplied"
        icon={Zap}
      />

      <MetricCard
        title="Peak Demand"
        value={formatNumber(
          metrics.peakDemandKw
        )}
        unit="kW"
        description="Maximum simultaneous demand"
        icon={TrendingUp}
        variant="amber"
      />

      <MetricCard
        title="Unmet Demand"
        value={formatNumber(
          metrics.unmetDemandKwh
        )}
        unit="kWh"
        description="Energy demand not supplied"
        icon={BatteryWarning}
        variant="red"
      />
    </div>
  );
}