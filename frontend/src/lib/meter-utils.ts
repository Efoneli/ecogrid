import type {
  MeterReading,
  MeterEnergySummary,
} from "@/types/devices";

export function parseMeterDate(value: string) {
  return new Date(
    value
      .replace(" ", "T")
      .replace(/([+-]\d{2})$/, "$1:00")
  );
}

export function formatMeterDate(
  value: string | null,
  timeOnly = false
) {
  if (!value) return "Unavailable";

  const date = parseMeterDate(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    ...(timeOnly
      ? {}
      : {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function calculateMeterSummary(
  readings: MeterReading[]
): MeterEnergySummary {
  const sum = (key: keyof MeterReading) =>
    readings.reduce(
      (total, reading) => total + Number(reading[key] ?? 0),
      0
    );

  const totalDemandKwh = sum("demandKwh");
  const totalConsumptionKwh = sum("consumptionKwh");
  const totalSolarUsedKwh = sum("solarUsedKwh");

  return {
    totalDemandKwh,
    totalConsumptionKwh,

    totalSolarGenerationKwh: sum("solarGenerationKwh"),
    totalSolarUsedKwh,

    totalGridEnergyKwh: sum("gridEnergyKwh"),
    totalGeneratorEnergyKwh: sum("generatorEnergyKwh"),
    totalUnmetDemandKwh: sum("unmetDemandKwh"),

    peakDemandKw: readings.reduce(
      (peak, reading) => Math.max(peak, reading.demandKw),
      0
    ),

    renewableShare:
      totalConsumptionKwh > 0
        ? (totalSolarUsedKwh / totalConsumptionKwh) * 100
        : null,

    energyReliability:
      totalDemandKwh > 0
        ? (totalConsumptionKwh / totalDemandKwh) * 100
        : null,

    gridAvailability:
      readings.length > 0
        ? (readings.filter((r) => r.gridAvailable).length /
            readings.length) *
          100
        : null,

    averageVoltage:
      readings.length > 0
        ? sum("voltageV") / readings.length
        : null,

    anomalyCount: readings.filter((r) => r.isAnomaly).length,
  };
}