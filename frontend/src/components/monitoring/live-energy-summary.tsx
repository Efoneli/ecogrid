import {
  Zap,
  Activity,
  Sun,
  TriangleAlert,
} from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";

import type {
  LatestTelemetryReading,
} from "@/types/telemetry";

import { formatNumber } from "@/lib/utils";

interface LiveEnergySummaryProps {
  readings: LatestTelemetryReading[];
}

export function LiveEnergySummary({
  readings,
}: LiveEnergySummaryProps) {
  const totalPower = readings.reduce(
    (sum, reading) =>
      sum + Number(reading.activePowerKw),
    0
  );

  const totalConsumption = readings.reduce(
    (sum, reading) =>
      sum + Number(reading.consumptionKwh),
    0
  );

  const totalSolar = readings.reduce(
    (sum, reading) =>
      sum + Number(reading.solarUsedKwh),
    0
  );

  const anomalies = readings.filter(
    (reading) => reading.isAnomaly
  ).length;

  const hasReadings = readings.length > 0;

  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-semibold">
          Latest Energy Snapshot
        </h2>

        <p className="mt-1 text-xs text-muted">
          Aggregated latest available reading from each
          reporting meter. Readings may have different
          simulation timestamps.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Active Power"
          value={
            hasReadings
              ? formatNumber(totalPower)
              : "—"
          }
          unit="kW"
          description="Sum of latest meter power readings"
          icon={Zap}
        />

        <MetricCard
          title="Interval Consumption"
          value={
            hasReadings
              ? formatNumber(totalConsumption)
              : "—"
          }
          unit="kWh"
          description="Latest 15-minute readings per meter"
          icon={Activity}
          variant="blue"
        />

        <MetricCard
          title="Solar Energy Used"
          value={
            hasReadings
              ? formatNumber(totalSolar)
              : "—"
          }
          unit="kWh"
          description="Solar contribution in latest readings"
          icon={Sun}
        />

        <MetricCard
          title="Anomaly Flags"
          value={hasReadings ? anomalies : "—"}
          description="Synthetic anomalies in latest readings"
          icon={TriangleAlert}
          variant="red"
        />
      </div>
    </section>
  );
}