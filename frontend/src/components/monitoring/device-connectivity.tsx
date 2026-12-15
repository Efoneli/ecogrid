import {
  Wifi,
  WifiOff,
  CircleDashed,
} from "lucide-react";

import type {
  TelemetryStatsResponse,
} from "@/types/telemetry";

interface DeviceConnectivityProps {
  stats: TelemetryStatsResponse;
}

export function DeviceConnectivity({
  stats,
}: DeviceConnectivityProps) {
  const { devices } = stats;

  const onlinePercentage =
    devices.total > 0
      ? (devices.online / devices.total) * 100
      : 0;

  const statuses = [
    {
      label: "Online",
      count: devices.online,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
      icon: Wifi,
    },
    {
      label: "Offline",
      count: devices.offline,
      color: "bg-red-500",
      textColor: "text-red-500",
      icon: WifiOff,
    },
    {
      label: "Inactive",
      count: devices.inactive,
      color: "bg-gray-300",
      textColor: "text-gray-500",
      icon: CircleDashed,
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <h2 className="font-semibold">
        Device Connectivity
      </h2>

      <p className="mt-1 text-xs text-muted">
        Current connectivity across virtual smart meters
      </p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-4xl font-bold">
          {devices.online}
        </span>

        <span className="text-lg text-muted">
          / {devices.total} online
        </span>
      </div>

      <div className="mt-2 text-sm font-medium text-primary">
        {onlinePercentage.toFixed(1)}% online
      </div>

      <div className="mt-6 grid grid-cols-12 gap-2">
        {statuses.flatMap((status) =>
          Array.from(
            { length: status.count },
            (_, index) => (
              <div
                key={`${status.label}-${index}`}
                title={status.label}
                className={`aspect-square rounded-md ${status.color}`}
              />
            )
          )
        )}
      </div>

      <div className="mt-6 flex flex-wrap justify-between gap-4">
        {statuses.map((status) => {
          const Icon = status.icon;

          return (
            <div key={status.label}>
              <div
                className={`flex items-center gap-2 ${status.textColor}`}
              >
                <Icon size={16} />

                <span className="text-xs font-medium">
                  {status.label}
                </span>
              </div>

              <p className="mt-2 text-xl font-bold">
                {status.count}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}