"use client";

import { useState } from "react";

import {
  Wifi,
  WifiOff,
  Database,
  CircleDashed,
  RefreshCw,
  Pause,
  Play,
  Clock,
  Info,
} from "lucide-react";

import {
  useMqttStatus,
  useTelemetryStats,
  useLatestTelemetry,
} from "@/features/telemetry/use-telemetry";

import { MetricCard } from "@/components/dashboard/metric-card";

import { ConnectionStatus } from "@/components/monitoring/connection-status";

import { DeviceConnectivity } from "@/components/monitoring/device-connectivity";

import { MqttStream } from "@/components/monitoring/mqtt-stream";

import { TelemetryTable } from "@/components/monitoring/telemetry-table";

import { LiveEnergySummary } from "@/components/monitoring/live-energy-summary";

import { LoadingState } from "@/components/ui/loading-state";

import { ErrorState } from "@/components/ui/error-state";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

export default function LiveMonitoringPage() {
  const [autoRefresh, setAutoRefresh] =
    useState(true);

  const mqtt = useMqttStatus(autoRefresh);
  const stats = useTelemetryStats(autoRefresh);
  const telemetry = useLatestTelemetry(autoRefresh);

  const refreshAll = async () => {
    await Promise.all([
      mqtt.refetch(),
      stats.refetch(),
      telemetry.refetch(),
    ]);
  };

  const isFetching =
    mqtt.isFetching ||
    stats.isFetching ||
    telemetry.isFetching;

  if (
    mqtt.isPending ||
    stats.isPending ||
    telemetry.isPending
  ) {
    return <LoadingState />;
  }

  if (
    !mqtt.data ||
    !stats.data ||
    !telemetry.data
  ) {
    return (
      <ErrorState
        message="Unable to retrieve live telemetry. Ensure the EcoGrid backend is running."
        onRetry={() => {
          void refreshAll();
        }}
      />
    );
  }

  const hasRefreshError =
    mqtt.isError ||
    stats.isError ||
    telemetry.isError;

  const deviceStats = stats.data.devices;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Live Monitoring
          </h1>

          <p className="mt-1 text-sm text-muted">
            Monitor incoming IoT telemetry across
            the EcoGrid virtual smart meter network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() =>
              setAutoRefresh((previous) => !previous)
            }
            aria-pressed={autoRefresh}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${
              autoRefresh
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-border bg-white text-muted"
            }`}
          >
            {autoRefresh ? (
              <Pause size={16} />
            ) : (
              <Play size={16} />
            )}

            Auto-refresh{" "}
            {autoRefresh ? "ON" : "OFF"}
          </button>

          <button
            onClick={() => {
              void refreshAll();
            }}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium hover:bg-background disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={
                isFetching ? "animate-spin" : ""
              }
            />

            Refresh
          </button>
        </div>
      </div>

      {/* Refresh failure warning */}
      {hasRefreshError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Some telemetry requests failed. Showing
          previously retrieved data.
        </div>
      )}

      {/* Simulation disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4 text-blue-800">
        <Info
          size={18}
          className="mt-0.5 shrink-0"
        />

        <div>
          <p className="text-sm font-medium">
            Accelerated IoT simulation
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            Each simulation cycle represents 15 minutes
            of virtual energy activity. Measurements are
            synthetic and do not originate from physical
            smart meters.
          </p>
        </div>
      </div>

      {/* Connection status */}
      <ConnectionStatus
        mqtt={mqtt.data}
        stats={stats.data}
      />

      {/* Device metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Online Devices"
          value={deviceStats.online}
          description={`Out of ${deviceStats.total} virtual meters`}
          icon={Wifi}
        />

        <MetricCard
          title="Total Live Readings"
          value={formatNumber(
            stats.data.totalReadings,
            0
          )}
          description="Stored live simulation readings"
          icon={Database}
          variant="blue"
        />

        <MetricCard
          title="Offline Devices"
          value={deviceStats.offline}
          description="Previously reporting devices now offline"
          icon={WifiOff}
          variant="red"
        />

        <MetricCard
          title="Inactive Devices"
          value={deviceStats.inactive}
          description="Devices without received telemetry"
          icon={CircleDashed}
          variant="amber"
        />
      </div>

      {/* Connectivity and MQTT statistics */}
      <div className="grid gap-5 xl:grid-cols-2">
        <DeviceConnectivity stats={stats.data} />

        <MqttStream mqtt={mqtt.data} />
      </div>

      {/* Simulation time information */}
      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Clock
            size={19}
            className="text-primary"
          />

          <h2 className="font-semibold">
            Simulation Timeline
          </h2>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <div>
            <p className="text-xs text-muted">
              Simulation start
            </p>

            <p className="mt-2 text-sm font-semibold">
              {stats.data.simulationStart
                ? formatTimestamp(
                    stats.data.simulationStart
                  )
                : "Not started"}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Latest simulation timestamp
            </p>

            <p className="mt-2 text-sm font-semibold">
              {stats.data.simulationEnd
                ? formatTimestamp(
                    stats.data.simulationEnd
                  )
                : "No readings"}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Actual last received time
            </p>

            <p className="mt-2 text-sm font-semibold">
              {stats.data.lastReceivedAt
                ? formatTimestamp(
                    stats.data.lastReceivedAt
                  )
                : "No readings"}
            </p>
          </div>
        </div>
      </section>

      {/* Latest energy snapshot */}
      <LiveEnergySummary
        readings={telemetry.data.data}
      />

      {/* Smart meter table */}
      <TelemetryTable
        readings={telemetry.data.data}
      />

      <p className="text-center text-xs text-muted">
        {autoRefresh
          ? "Telemetry refreshes automatically every 5 seconds."
          : "Automatic telemetry refresh is paused."}
      </p>
    </div>
  );
}