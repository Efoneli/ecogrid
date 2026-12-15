"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";

import type { MeterReading } from "@/types/devices";

import {
  formatMeterDate,
  parseMeterDate,
} from "@/lib/meter-utils";

export function MeterConsumptionChart({
  readings,
}: {
  readings: MeterReading[];
}) {
  const data = [...readings]
    .sort(
      (a, b) =>
        parseMeterDate(a.timestamp).getTime() -
        parseMeterDate(b.timestamp).getTime()
    )
    .map((reading) => ({
      ...reading,
      time: formatMeterDate(reading.timestamp, true),
    }));

  if (!data.length) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center text-sm text-slate-500">
        No measurements available for this selection.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-[#10372c]">
          Energy Demand and Consumption
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Energy requested and supplied per 15-minute interval.
        </p>

        <div className="mt-6 h-[320px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="meterConsumption"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#10b981"
                    stopOpacity={0.25}
                  />

                  <stop
                    offset="95%"
                    stopColor="#10b981"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) =>
                  formatMeterDate(value, true)
                }
                tick={{ fontSize: 11 }}
                minTickGap={35}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                unit=" kWh"
                width={65}
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatMeterDate(String(value))
                }
              />

              <Legend />

              <Area
                type="monotone"
                dataKey="demandKwh"
                name="Energy Demand (kWh)"
                stroke="#2563eb"
                strokeWidth={2}
                strokeDasharray="5 4"
                fill="transparent"
              />

              <Area
                type="monotone"
                dataKey="consumptionKwh"
                name="Energy Supplied (kWh)"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#meterConsumption)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-[#10372c]">
          Voltage Profile
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Recorded voltage compared with the simulation's
          nominal voltage of 230 V.
        </p>

        <div className="mt-6 h-[280px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) =>
                  formatMeterDate(value, true)
                }
                tick={{ fontSize: 11 }}
                minTickGap={35}
              />

              <YAxis
                domain={["auto", "auto"]}
                tick={{ fontSize: 11 }}
                unit=" V"
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatMeterDate(String(value))
                }
              />

              <Legend />

              <ReferenceLine
                y={230}
                stroke="#94a3b8"
                strokeDasharray="5 5"
                ifOverflow="extendDomain"
                label="Nominal 230 V"
              />

              <Line
                type="monotone"
                dataKey="voltageV"
                name="Voltage (V)"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}