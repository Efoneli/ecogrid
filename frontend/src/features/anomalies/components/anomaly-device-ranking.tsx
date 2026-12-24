
"use client";

import type {
  AnomalyDevicesResponse,
} from "../types";

export function AnomalyDeviceRanking({
  data,
  onSelectDevice,
}: {
  data: AnomalyDevicesResponse;
  onSelectDevice: (id: string) => void;
}) {
  const devices = data.data.slice(0, 8);

  const max = Math.max(
    1,
    ...devices.map((item) => item.totalAnomalies),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">
        Most frequently flagged smart meters
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Top eight devices by detection count
      </p>

      <div className="mt-6 space-y-5">
        {devices.map((device) => (
          <button
            key={device.deviceId}
            onClick={() =>
              onSelectDevice(device.deviceId)
            }
            className="block w-full rounded-lg text-left hover:bg-slate-50"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {device.buildingName}
                </p>

                <p className="text-xs text-slate-500">
                  {device.deviceId}
                </p>
              </div>

              <span className="text-sm font-semibold text-slate-900">
                {device.totalAnomalies}
              </span>
            </div>

            <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="bg-emerald-500"
                style={{
                  width: `${device.lowSeverity / max * 100}%`,
                }}
              />

              <div
                className="bg-amber-500"
                style={{
                  width: `${device.mediumSeverity / max * 100}%`,
                }}
              />

              <div
                className="bg-red-500"
                style={{
                  width: `${device.highSeverity / max * 100}%`,
                }}
              />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-xs text-slate-500">
        {[
          ["Low", "bg-emerald-500"],
          ["Medium", "bg-amber-500"],
          ["High", "bg-red-500"],
        ].map(([label, color]) => (
          <span
            key={label}
            className="flex items-center gap-2"
          >
            <span
              className={`h-2 w-2 rounded-full ${color}`}
            />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
