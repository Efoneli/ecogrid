import {
  Zap,
  Activity,
  Gauge,
  Thermometer,
  ChartNoAxesCombined,
  Plug,
} from "lucide-react";

import type { DeviceLatestReading } from "@/types/devices";
import { formatMeterDate } from "@/lib/meter-utils";

export function MeterElectricalMetrics({
  reading,
}: {
  reading: DeviceLatestReading | null;
}) {
  const metrics = [
    {
      label: "Active Power",
      value: reading?.activePowerKw,
      unit: "kW",
      icon: Zap,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Voltage",
      value: reading?.voltageV,
      unit: "V",
      icon: Activity,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Current",
      value: reading?.currentA,
      unit: "A",
      icon: Gauge,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Power Factor",
      value: reading?.powerFactor,
      unit: "",
      icon: ChartNoAxesCombined,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Temperature",
      value: reading?.temperatureC,
      unit: "°C",
      icon: Thermometer,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[#10372c]">
          Latest Electrical Measurements
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Recorded simulation time:{" "}
          {formatMeterDate(reading?.timestamp ?? null)} WAT
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="rounded-xl border border-gray-200
                bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {metric.label}
                </p>

                <div className={`rounded-lg p-3 ${metric.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#10372c]">
                  {metric.value?.toFixed(2) ?? "—"}
                </span>

                <span className="text-sm text-slate-500">
                  {metric.unit}
                </span>
              </div>
            </div>
          );
        })}

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Recorded Grid Status
            </p>

            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Plug size={20} />
            </div>
          </div>

          <p
            className={`mt-4 text-2xl font-bold ${
              !reading
                ? "text-slate-400"
                : reading.gridAvailable
                  ? "text-emerald-600"
                  : "text-red-600"
            }`}
          >
            {!reading
              ? "Unavailable"
              : reading.gridAvailable
                ? "Available"
                : "Unavailable"}
          </p>
        </div>
      </div>
    </section>
  );
}