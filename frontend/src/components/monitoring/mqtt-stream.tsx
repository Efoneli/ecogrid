import {
  ArrowDownToLine,
  Database,
  Copy,
  CircleX,
} from "lucide-react";

import type {
  MqttStatusResponse,
} from "@/types/telemetry";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

export function MqttStream({
  mqtt,
}: {
  mqtt: MqttStatusResponse;
}) {
  const metrics = [
    {
      label: "Received messages",
      value: mqtt.receivedMessages,
      icon: ArrowDownToLine,
      color: "text-blue-600",
    },
    {
      label: "Inserted messages",
      value: mqtt.insertedMessages,
      icon: Database,
      color: "text-emerald-600",
    },
    {
      label: "Duplicate messages",
      value: mqtt.duplicateMessages,
      icon: Copy,
      color: "text-amber-600",
    },
    {
      label: "Rejected messages",
      value: mqtt.rejectedMessages,
      icon: CircleX,
      color: "text-red-500",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        MQTT Message Stream
      </h2>

      <p className="mt-1 text-xs text-muted">
        Backend telemetry ingestion statistics
      </p>

      <div className="mt-5 divide-y divide-border">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={17}
                  className={metric.color}
                />

                <span className="text-sm text-muted">
                  {metric.label}
                </span>
              </div>

              <span
                className={`font-semibold tabular-nums ${metric.color}`}
              >
                {formatNumber(metric.value, 0)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-lg bg-background p-3">
        <p className="text-xs text-muted">
          Last MQTT message
        </p>

        <p className="mt-1 text-sm font-medium">
          {mqtt.lastMessageAt
            ? formatTimestamp(mqtt.lastMessageAt)
            : "No messages received"}
        </p>
      </div>

      <p className="mt-3 text-[11px] text-muted">
        Message counters may reset when the backend
        restarts.
      </p>
    </section>
  );
}