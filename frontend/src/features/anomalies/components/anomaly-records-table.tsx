
"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FilterX,
  Loader2,
} from "lucide-react";

import { useAnomalyRecords } from "../hooks";

import type {
  AnomalyFilters,
  AnomalySeverity,
  BuildingType,
  AnomalyDevice,
  DistributionItem,
} from "../types";

import {
  formatDateTime,
  severityClass,
} from "../utils";

interface Props {
  filters: AnomalyFilters;
  onFiltersChange: (
    filters: AnomalyFilters,
  ) => void;
  devices: AnomalyDevice[];
  categories: DistributionItem[];
  onSelectAnomaly: (id: number) => void;
}

const selectClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500";

export function AnomalyRecordsTable({
  filters,
  onFiltersChange,
  devices,
  categories,
  onSelectAnomaly,
}: Props) {
  const query = useAnomalyRecords(filters);

  const update = (
    values: Partial<AnomalyFilters>,
  ) => {
    onFiltersChange({
      ...filters,
      ...values,
      page: 1,
    });
  };

  const pagination = query.data?.pagination;

  return (
    <section
      id="anomaly-records"
      className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">
              Anomaly records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Explore historical model detections
            </p>
          </div>

          <button
            onClick={() =>
              onFiltersChange({
                page: 1,
                limit: 20,
              })
            }
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <FilterX size={15} />
            Reset filters
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <select
            aria-label="Filter by severity"
            value={filters.severity ?? ""}
            onChange={(event) =>
              update({
                severity:
                  (event.target.value as AnomalySeverity) ||
                  undefined,
              })
            }
            className={selectClass}
          >
            <option value="">All severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            aria-label="Filter by building"
            value={filters.buildingType ?? ""}
            onChange={(event) =>
              update({
                buildingType:
                  (event.target.value as BuildingType) ||
                  undefined,
              })
            }
            className={selectClass}
          >
            <option value="">All buildings</option>
            <option value="household">Households</option>
            <option value="school">Schools</option>
            <option value="business">Businesses</option>
          </select>

          <select
            aria-label="Filter by device"
            value={filters.deviceId ?? ""}
            onChange={(event) =>
              update({
                deviceId:
                  event.target.value || undefined,
              })
            }
            className={selectClass}
          >
            <option value="">All devices</option>

            {devices.map((device) => (
              <option
                key={device.deviceId}
                value={device.deviceId}
              >
                {device.deviceId}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={filters.anomalyType ?? ""}
            onChange={(event) =>
              update({
                anomalyType:
                  event.target.value || undefined,
              })
            }
            className={selectClass}
          >
            <option value="">All categories</option>

            {categories.map((category) => (
              <option
                key={category.name}
                value={category.name}
              >
                {category.name}
              </option>
            ))}
          </select>

          <label className="flex flex-col gap-1 text-xs text-slate-500">
            Start date (WAT)

            <input
              type="date"
              className={selectClass}
              value={filters.startDate?.slice(0, 10) ?? ""}
              onChange={(event) =>
                update({
                  startDate: event.target.value
                    ? `${event.target.value}T00:00:00+01:00`
                    : undefined,
                })
              }
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-slate-500">
            End date (WAT)

            <input
              type="date"
              className={selectClass}
              value={filters.endDate?.slice(0, 10) ?? ""}
              onChange={(event) =>
                update({
                  endDate: event.target.value
                    ? `${event.target.value}T23:59:59.999+01:00`
                    : undefined,
                })
              }
            />
          </label>
        </div>
      </div>

      {query.isFetching && (
        <div className="flex items-center gap-2 px-5 pb-3 text-xs text-slate-500">
          <Loader2
            size={14}
            className="animate-spin"
          />
          Loading records...
        </div>
      )}

      {query.isError ? (
        <div className="p-8 text-center text-sm text-red-600">
          {query.error.message}

          <button
            onClick={() => query.refetch()}
            className="ml-2 underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-y border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                {[
                  "Timestamp",
                  "Smart meter",
                  "Anomaly category",
                  "Severity",
                  "Score",
                  "Injected anomaly",
                  "",
                ].map((label, index) => (
                  <th
                    key={index}
                    className="px-5 py-3 font-medium"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {query.data?.data.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600">
                    {formatDateTime(record.timestamp)}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {record.deviceId}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {record.buildingName}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {record.anomalyType}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ${severityClass(record.severity)}`}
                    >
                      {record.severity}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-slate-600">
                    {record.anomalyScore?.toFixed(4) ?? "—"}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-600">
                    {record.injectedAnomaly
                      ? "Yes"
                      : "No"}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() =>
                        onSelectAnomaly(record.id)
                      }
                      aria-label={`View anomaly ${record.id}`}
                      className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {!query.isFetching &&
                query.data?.data.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-12 text-center text-slate-500"
                    >
                      No anomalies match these filters.
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>
      )}

      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="text-xs text-slate-500">
            {pagination.total.toLocaleString()} matching
            records
          </p>

          <div className="flex items-center gap-3">
            <select
              aria-label="Records per page"
              value={filters.limit ?? 20}
              onChange={(event) =>
                update({
                  limit: Number(event.target.value),
                })
              }
              className={selectClass}
            >
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
              <option value={100}>100 per page</option>
            </select>

            <button
              disabled={
                query.isFetching ||
                !pagination.hasPreviousPage
              }
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  page: pagination.page - 1,
                })
              }
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="text-xs text-slate-600">
              {pagination.total === 0
                ? "0 / 0"
                : `${pagination.page} / ${pagination.totalPages}`}
            </span>

            <button
              disabled={
                query.isFetching ||
                !pagination.hasNextPage
              }
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  page: pagination.page + 1,
                })
              }
              aria-label="Next page"
              className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
