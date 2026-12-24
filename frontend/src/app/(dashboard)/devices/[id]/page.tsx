"use client";

import { useMemo, useState } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import {
  ArrowLeft,
  House,
  GraduationCap,
  Building2,
  RefreshCw,
  Info,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  useDevice,
  useDeviceReadings,
} from "@/features/devices/use-devices";

import { Suspense } from "react";

import { MeterStatus } from "@/components/devices/meter-status";
import { MeterElectricalMetrics } from "@/components/devices/meter-electrical-metrics";
import { MeterConfiguration } from "@/components/devices/meter-configuration";
import { MeterConsumptionChart } from "@/components/devices/meter-consumption-chart";
import { MeterEnergyPerformance } from "@/components/devices/meter-energy-performance";
import { MeterReadingsTable } from "@/components/devices/meter-readings-table";

import {
  calculateMeterSummary,
  formatMeterDate,
  parseMeterDate,
} from "@/lib/meter-utils";

import type {
  DeviceDataSource,
} from "@/types/devices";

const buildingIcons = {
  household: House,
  school: GraduationCap,
  business: Building2,
};

function MeterDetailsContent() {
  const { id } = useParams<{ id: string }>();

  const [source, setSource] =
    useState<DeviceDataSource>("historical_simulation");

  const deviceQuery = useDevice(id);

  const readingsQuery = useDeviceReadings(
    id,
    source,
    96
  );

  const readings = useMemo(
    () =>
      [...(readingsQuery.data?.data ?? [])].sort(
        (a, b) =>
          parseMeterDate(a.timestamp).getTime() -
          parseMeterDate(b.timestamp).getTime()
      ),
    [readingsQuery.data]
  );

  const summary = useMemo(
    () => calculateMeterSummary(readings),
    [readings]
  );

  const device = deviceQuery.data;

  const isRefreshing =
    deviceQuery.isFetching || readingsQuery.isFetching;

  function refresh() {
    void deviceQuery.refetch();
    void readingsQuery.refetch();
  }

  if (deviceQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-3 py-24">
        <Loader2 className="animate-spin text-emerald-600" />

        <p className="text-sm text-slate-500">
          Loading meter profile...
        </p>
      </div>
    );
  }

  if (!device || deviceQuery.isError) {
    return (
      <div className="space-y-5">
        <Link
          href="/devices"
          className="inline-flex items-center gap-2 text-sm text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Smart Meters
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          Unable to retrieve the selected meter.

          <button
            onClick={() => deviceQuery.refetch()}
            className="ml-3 underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const BuildingIcon = buildingIcons[device.buildingType];

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        href="/devices"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700"
      >
        <ArrowLeft size={16} />
        Back to Smart Meters
      </Link>

      {/* Meter heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-emerald-100 p-4 text-emerald-700">
            <BuildingIcon size={28} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-[#10372c]">
                {device.buildingName}
              </h1>

              <MeterStatus status={device.status} />
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {device.id} · {device.buildingId}
            </p>
          </div>
        </div>

        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-lg
            border border-gray-200 bg-white px-4 py-2.5
            text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Research notice */}
      <div className="flex gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-800">
        <Info size={19} className="mt-0.5 shrink-0" />

        <div>
          <p className="text-sm font-semibold">
            Virtual Smart Meter Profile
          </p>

          <p className="mt-1 text-xs leading-relaxed">
            This device represents a simulated building within
            the EcoGrid Abuja Demo Community. All measurements
            are synthetic and intended for research purposes.
          </p>
        </div>
      </div>

      {/* Latest measurements */}
      <MeterElectricalMetrics
        reading={device.latestReading}
      />

      {/* Device configuration */}
      <MeterConfiguration device={device} />

      {/* Data source selector */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#10372c]">
              Meter Energy Analytics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Explore the latest 96 available measurements
              from the selected data source.
            </p>
          </div>

          <select
            aria-label="Measurement data source"
            value={source}
            onChange={(event) =>
              setSource(
                event.target.value as DeviceDataSource
              )
            }
            className="rounded-lg border border-gray-200
              bg-white px-4 py-2.5 text-sm outline-none
              focus:border-emerald-500"
          >
            <option value="historical_simulation">
              Historical Simulation
            </option>

            <option value="live_simulation">
              Live Simulation
            </option>
          </select>
        </div>

        {readings.length > 0 && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-slate-600">
              {formatMeterDate(readings[0].timestamp)}
              {" — "}
              {formatMeterDate(
                readings[readings.length - 1].timestamp
              )}{" "}
              WAT
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {readings.length} measurement records
            </p>
          </div>
        )}
      </section>

      {/* Loading */}
      {readingsQuery.isPending && (
        <div className="flex items-center justify-center gap-3 py-16">
          <Loader2 className="animate-spin text-emerald-600" />

          <p className="text-sm text-slate-500">
            Loading energy measurements...
          </p>
        </div>
      )}

      {/* Error */}
      {readingsQuery.isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <AlertCircle size={20} />

          <p className="text-sm">
            Unable to load measurement records.
          </p>

          <button
            onClick={() => readingsQuery.refetch()}
            className="ml-auto text-sm underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {readingsQuery.isSuccess && !readings.length && (
        <div className="rounded-xl border bg-white p-10 text-center text-sm text-slate-500">
          No measurements have been recorded for this data source.
        </div>
      )}

      {/* Energy analytics */}
      {readingsQuery.isSuccess && readings.length > 0 && (
        <>
          <MeterEnergyPerformance summary={summary} />

          <MeterConsumptionChart readings={readings} />

          <MeterReadingsTable
            key={`${id}-${source}`}
            readings={readings}
          />
        </>
      )}

      <p className="text-center text-xs text-slate-500">
        EcoGrid Research Prototype · Individual Smart Meter Analytics
      </p>
    </div>
  );
}


export default function MeterDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center text-sm text-slate-500">
          Loading smart meter details...
        </div>
      }
    >
      <MeterDetailsContent />
    </Suspense>
  );
}