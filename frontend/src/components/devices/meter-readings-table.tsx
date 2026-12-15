"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { MeterReading } from "@/types/devices";

import {
  formatMeterDate,
  parseMeterDate,
} from "@/lib/meter-utils";

const PAGE_SIZE = 10;

export function MeterReadingsTable({
  readings,
}: {
  readings: MeterReading[];
}) {
  const [page, setPage] = useState(1);

  const sorted = [...readings].sort(
    (a, b) =>
      parseMeterDate(b.timestamp).getTime() -
      parseMeterDate(a.timestamp).getTime()
  );

  const totalPages = Math.max(
    1,
    Math.ceil(sorted.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;

  const visible = sorted.slice(start, start + PAGE_SIZE);

  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="p-5">
        <h2 className="text-lg font-semibold text-[#10372c]">
          Measurement Records
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Individual synthetic energy and electrical readings.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-y border-gray-100 bg-gray-50">
            <tr>
              {[
                "Simulation Time (WAT)",
                "Voltage",
                "Current",
                "Power",
                "Demand",
                "Consumption",
                "Grid",
                "Anomaly",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-4 font-medium text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {visible.map((reading) => (
              <tr
                key={reading.timestamp}
                className="hover:bg-gray-50"
              >
                <td className="px-4 py-4">
                  {formatMeterDate(reading.timestamp)}
                </td>

                <td className="px-4 py-4">
                  {reading.voltageV.toFixed(2)} V
                </td>

                <td className="px-4 py-4">
                  {reading.currentA.toFixed(2)} A
                </td>

                <td className="px-4 py-4">
                  {reading.activePowerKw.toFixed(2)} kW
                </td>

                <td className="px-4 py-4">
                  {reading.demandKwh.toFixed(3)} kWh
                </td>

                <td className="px-4 py-4">
                  {reading.consumptionKwh.toFixed(3)} kWh
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      reading.gridAvailable
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {reading.gridAvailable ? "ON" : "OFF"}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      reading.isAnomaly
                        ? "bg-red-50 text-red-700"
                        : "bg-gray-100 text-slate-500"
                    }`}
                  >
                    {reading.isAnomaly ? "Injected" : "Normal"}
                  </span>
                </td>
              </tr>
            ))}

            {!visible.length && (
              <tr>
                <td
                  colSpan={8}
                  className="p-10 text-center text-slate-500"
                >
                  No readings available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
        <p className="text-xs text-slate-500">
          Showing {sorted.length ? start + 1 : 0}–
          {Math.min(start + PAGE_SIZE, sorted.length)} of{" "}
          {sorted.length} readings
        </p>

        <div className="flex items-center gap-3">
          <button
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          <span className="text-xs text-slate-500">
            {currentPage} / {totalPages}
          </span>

          <button
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-lg border p-2 disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}