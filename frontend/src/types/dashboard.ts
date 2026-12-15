export type DashboardPeriod =
  | "24h"
  | "7d"
  | "30d"
  | "90d";

export interface DashboardMetrics {
  totalDemandKwh: number;
  totalConsumptionKwh: number;
  solarGenerationKwh: number;
  solarUsedKwh: number;
  gridEnergyKwh: number;
  generatorEnergyKwh: number;
  unmetDemandKwh: number;
  renewableShare: number;
  energyReliability: number;
  gridAvailability: number;
  averageTemperature: number;
  peakDemandKw: number;
  syntheticAnomalies: number;
  reportingDevices: number;
  totalReadings: number;
}

export interface DashboardSummary {
  period: DashboardPeriod;
  periodStart: string;
  periodEnd: string;
  dataSource: string;
  metrics: DashboardMetrics;
}