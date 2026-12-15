import {
  Radio,
  RadioTower,
  Clock,
  CircleAlert,
} from "lucide-react";

import type {
  MqttStatusResponse,
  TelemetryStatsResponse,
} from "@/types/telemetry";

import { formatTimestamp } from "@/lib/utils";

interface ConnectionStatusProps {
  mqtt: MqttStatusResponse;
  stats: TelemetryStatsResponse;
}

export function ConnectionStatus({
  mqtt,
  stats,
}: ConnectionStatusProps) {
  const connected =
    mqtt.connected && mqtt.subscribed;

  const streaming =
    connected && stats.devices.online > 0;

  const StatusIcon = streaming
    ? RadioTower
    : CircleAlert;

  return (
    <section
      className={`rounded-xl border p-4 ${
        streaming
          ? "border-emerald-100 bg-emerald-50"
          : "border-amber-100 bg-amber-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <StatusIcon
          size={22}
          className={
            streaming
              ? "text-emerald-600"
              : "text-amber-600"
          }
        />

        <div className="flex-1">
          <h2 className="text-sm font-semibold">
            {streaming
              ? "Telemetry devices reporting"
              : connected
                ? "Broker connected — awaiting telemetry"
                : "MQTT connection unavailable"}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {streaming
              ? "Virtual smart meters have recently reported readings."
              : "Previously stored telemetry remains available for analysis."}
          </p>

          <div className="mt-3 flex flex-wrap gap-5 text-xs text-muted">
            <span className="flex items-center gap-2">
              <Radio size={14} />
              {mqtt.broker}
            </span>

            <span className="flex items-center gap-2">
              <Clock size={14} />

              Last received:{" "}
              {stats.lastReceivedAt
                ? formatTimestamp(
                    stats.lastReceivedAt
                  )
                : "No readings received"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}