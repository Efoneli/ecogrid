"use client";

import { useMemo, useState } from "react";

import {
  RefreshCw,
  Info,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useDevices } from "@/features/devices/use-devices";
import { MeterSummary } from "@/components/devices/meter-summary";
import { MeterFilters } from "@/components/devices/meter-filters";
import { MeterTable } from "@/components/devices/meter-table";

import type {
  MeterFilters as FilterState,
} from "@/types/devices";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  buildingType: "all",
  status: "all",
  energySource: "all",
};

export default function SmartMetersPage() {
  const devicesQuery = useDevices();

  const [filters, setFilters] =
    useState<FilterState>(DEFAULT_FILTERS);

  const devices = devicesQuery.data ?? [];

  const filteredDevices = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return devices.filter((device) => {
      const matchesSearch =
        !search ||
        device.id.toLowerCase().includes(search) ||
        device.buildingName.toLowerCase().includes(search) ||
        device.buildingId.toLowerCase().includes(search);

      const matchesType =
        filters.buildingType === "all" ||
        device.buildingType === filters.buildingType;

      const matchesStatus =
        filters.status === "all" ||
        device.status === filters.status;

      const matchesEnergy =
        filters.energySource === "all" ||
        (filters.energySource === "solar" &&
          device.configuration.hasSolar) ||
        (filters.energySource === "generator" &&
          device.configuration.hasGenerator);

      return (
        matchesSearch &&
        matchesType &&
        matchesStatus &&
        matchesEnergy
      );
    });
  }, [devices, filters]);

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#10372c]">
            Smart Meters
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Explore individual devices across the EcoGrid community.
          </p>
        </div>

        <button
          onClick={() => devicesQuery.refetch()}
          disabled={devicesQuery.isFetching}
          className="inline-flex items-center gap-2 rounded-lg
            border border-gray-200 bg-white px-4 py-2.5
            text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              devicesQuery.isFetching ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* Research disclaimer */}
      <div className="flex gap-3 rounded-xl border
        border-emerald-100 bg-emerald-50 p-4 text-emerald-800"
      >
        <Info size={19} className="mt-0.5 shrink-0" />

        <div>
          <p className="text-sm font-semibold">
            Virtual Smart Meter Network
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            All devices represent simulated buildings within a
            hypothetical Abuja community. Measurements are
            synthetic and intended for research purposes.
          </p>
        </div>
      </div>

      {/* Loading state */}
      {devicesQuery.isPending && (
        <div className="flex items-center justify-center gap-3 py-24">
          <Loader2 className="animate-spin text-emerald-600" />

          <span className="text-sm text-slate-500">
            Loading smart meters...
          </span>
        </div>
      )}

      {/* Error state */}
      {devicesQuery.isError && (
        <div className="rounded-xl border border-red-200
          bg-red-50 p-5 text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={19} />
            <p className="font-medium">
              Unable to load smart meters
            </p>
          </div>

          <p className="mt-2 text-sm">
            Check that the EcoGrid backend is running.
          </p>

          <button
            onClick={() => devicesQuery.refetch()}
            className="mt-4 rounded-lg bg-red-600
              px-4 py-2 text-sm text-white"
          >
            Try again
          </button>
        </div>
      )}

      {devicesQuery.isSuccess && (
        <>
          <MeterSummary devices={devices} />

          {/* Directory */}
          <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="space-y-5 p-5">
              <div>
                <h2 className="text-lg font-semibold text-[#10372c]">
                  Meter Directory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Search, filter and explore registered smart meters.
                </p>
              </div>

              <MeterFilters
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
              />

              <p className="text-xs text-slate-500">
                Showing {filteredDevices.length} of{" "}
                {devices.length} smart meters
              </p>
            </div>

            <MeterTable devices={filteredDevices} />
          </section>
        </>
      )}

      <p className="text-center text-xs text-slate-500">
        EcoGrid Research Prototype · Virtual Smart Meter Network
      </p>
    </div>
  );
}