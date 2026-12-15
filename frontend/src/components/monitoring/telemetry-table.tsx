"use client";

import { useMemo, useState } from "react";

import {
  Search,
  House,
  School,
  Building2,
  TriangleAlert,
  CheckCircle2,
  Radio,
} from "lucide-react";

import type {
  LatestTelemetryReading,
} from "@/types/telemetry";

import {
  formatNumber,
  formatTimestamp,
} from "@/lib/utils";

interface TelemetryTableProps {
  readings: LatestTelemetryReading[];
}

const buildingIcons = {
  household: House,
  school: School,
  business: Building2,
};

export function TelemetryTable({
  readings,
}: TelemetryTableProps) {
  const [search, setSearch] = useState("");
  const [buildingType, setBuildingType] =
    useState("all");

  const [anomalyFilter, setAnomalyFilter] =
    useState("all");

  const filteredReadings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return readings.filter((reading) => {
      const matchesSearch =
        reading.deviceId.toLowerCase().includes(query) ||
        reading.buildingName.toLowerCase().includes(query);

      const matchesBuilding =
        buildingType === "all" ||
        reading.buildingType === buildingType;

      const matchesAnomaly =
        anomalyFilter === "all" ||
        (anomalyFilter === "anomaly" &&
          reading.isAnomaly) ||
        (anomalyFilter === "normal" &&
          !reading.isAnomaly);

      return (
        matchesSearch &&
        matchesBuilding &&
        matchesAnomaly
      );
    });
  }, [
    readings,
    search,
    buildingType,
    anomalyFilter,
  ]);

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 p-5 xl:flex-row xl:items-center">
        <div>
          <h2 className="font-semibold">
            Latest Smart Meter Readings
          </h2>

          <p className="mt-1 text-xs text-muted">
            Showing {filteredReadings.length} of{" "}
            {readings.length} reporting devices
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
            <Search
              size={16}
              className="text-muted"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search meters..."
              aria-label="Search smart meters"
              className="w-36 bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={buildingType}
            onChange={(event) =>
              setBuildingType(event.target.value)
            }
            aria-label="Filter building type"
            className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
          >
            <option value="all">
              All buildings
            </option>

            <option value="household">
              Households
            </option>

            <option value="school">
              Schools
            </option>

            <option value="business">
              Businesses
            </option>
          </select>

          <select
            value={anomalyFilter}
            onChange={(event) =>
              setAnomalyFilter(event.target.value)
            }
            aria-label="Filter anomaly status"
            className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
          >
            <option value="all">
              All readings
            </option>

            <option value="normal">
              Normal
            </option>

            <option value="anomaly">
              Anomalies
            </option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-y border-border bg-background text-xs text-muted">
            <tr>
              {[
                "Device",
                "Voltage",
                "Current",
                "Active Power",
                "Consumption",
                "Grid",
                "Status",
                "Simulation Time",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-5 py-3 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {filteredReadings.map((reading) => {
              const Icon =
                buildingIcons[reading.buildingType];

              return (
                <tr
                  key={reading.deviceId}
                  className="transition-colors hover:bg-background/60"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-emerald-50 p-2.5 text-primary">
                        <Icon size={18} />
                      </div>

                      <div>
                        <p className="font-semibold">
                          {reading.deviceId}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {reading.buildingName}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 tabular-nums">
                    {formatNumber(
                      reading.voltageV
                    )}{" "}
                    V
                  </td>

                  <td className="px-5 py-4 tabular-nums">
                    {formatNumber(
                      reading.currentA
                    )}{" "}
                    A
                  </td>

                  <td className="px-5 py-4 font-medium tabular-nums">
                    {formatNumber(
                      reading.activePowerKw
                    )}{" "}
                    kW
                  </td>

                  <td className="px-5 py-4 tabular-nums">
                    {formatNumber(
                      reading.consumptionKwh,
                      4
                    )}{" "}
                    kWh
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        reading.gridAvailable
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {reading.gridAvailable
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {reading.isAnomaly ? (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                        <TriangleAlert size={15} />
                        Anomaly
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={15} />
                        Normal
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-xs text-muted">
                    {formatTimestamp(
                      reading.timestamp
                    )}
                  </td>
                </tr>
              );
            })}

            {filteredReadings.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-16 text-center"
                >
                  <Radio
                    size={32}
                    className="mx-auto text-muted"
                  />

                  <p className="mt-4 font-medium">
                    No matching telemetry readings
                  </p>

                  <p className="mt-2 text-xs text-muted">
                    Check your filters or start the
                    Python publisher.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-border px-5 py-4 text-xs text-muted">
        Latest available synthetic telemetry for each
        reporting smart meter.
      </div>
    </section>
  );
}