"use client";

import { Download } from "lucide-react";

import type {
  EnergyTrendsResponse,
} from "@/types/analytics";

export function ExportAnalytics({
  analytics,
}: {
  analytics: EnergyTrendsResponse;
}) {
  const exportCsv = () => {
    const headers = [
      "timestamp",
      "data_source",
      "aggregation",
      "demand_kwh",
      "consumption_kwh",
      "peak_demand_kw",
      "solar_generation_kwh",
      "solar_used_kwh",
      "grid_energy_kwh",
      "generator_energy_kwh",
      "unmet_demand_kwh",
      "grid_availability_percent",
      "energy_reliability_percent",
    ];

    const rows = analytics.data.map(
      (reading) => [
        reading.timestamp,
        analytics.dataSource,
        analytics.aggregation,
        reading.demandKwh,
        reading.consumptionKwh,
        reading.peakDemandKw,
        reading.solarGenerationKwh,
        reading.solarUsedKwh,
        reading.gridEnergyKwh,
        reading.generatorEnergyKwh,
        reading.unmetDemandKwh,
        reading.gridAvailability ?? "",
        reading.energyReliability ?? "",
      ]
    );

    const escapeCsv = (value: unknown) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) =>
        row.map(escapeCsv).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `ecogrid-energy-analytics-${analytics.period}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  };

  return (
    <button
      onClick={exportCsv}
      disabled={analytics.data.length === 0}
      className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      <Download size={17} />

      Export CSV
    </button>
  );
}