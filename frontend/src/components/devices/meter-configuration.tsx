import { Settings2, Sun, Fuel } from "lucide-react";

import type { SmartMeter } from "@/types/devices";
import { formatMeterDate } from "@/lib/meter-utils";

export function MeterConfiguration({
  device,
}: {
  device: SmartMeter;
}) {
  const config = device.configuration;

  const fields = [
    { label: "Device ID", value: device.id },
    { label: "Building ID", value: device.buildingId },
    { label: "Building Name", value: device.buildingName },
    { label: "Building Type", value: device.buildingType },
    { label: "Base Load", value: `${config.baseLoadKw} kW` },
    { label: "Peak Load Capacity", value: `${config.peakLoadKw} kW` },
    {
      label: "Solar Capacity",
      value: `${config.solarCapacityKw} kW`,
    },
    {
      label: "Last Telemetry Received (WAT)",
      value: formatMeterDate(device.lastSeenAt),
    },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <Settings2 size={20} className="text-emerald-600" />

        <h2 className="text-lg font-semibold text-[#10372c]">
          Device Configuration
        </h2>
      </div>

      <p className="mt-2 text-sm text-slate-500">
        Virtual meter and building energy specifications.
      </p>

      <div className="mt-5 divide-y divide-gray-100">
        {fields.map((field) => (
          <div
            key={field.label}
            className="flex flex-wrap justify-between gap-2 py-3 text-sm"
          >
            <span className="text-slate-500">
              {field.label}
            </span>

            <span className="font-medium capitalize text-[#10372c]">
              {field.value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
          <Sun size={21} className="text-amber-500" />

          <p className="mt-2 text-sm font-medium">
            Solar System
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {config.hasSolar ? "Installed" : "Not installed"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
          <Fuel size={21} className="text-blue-600" />

          <p className="mt-2 text-sm font-medium">
            Backup Generator
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {config.hasGenerator ? "Installed" : "Not installed"}
          </p>
        </div>
      </div>
    </section>
  );
}