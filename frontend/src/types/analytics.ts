import type { DashboardPeriod } from "./dashboard";

export interface EnergySource {
  name: string;
  energyKwh: number;
  renewable: boolean;
  percentage: number;
}

export interface EnergySourcesResponse {
  period: DashboardPeriod;
  dataSource: string;
  totalConsumptionKwh: number;

  sources: EnergySource[];

  solarUtilization: {
    generatedKwh: number;
    usedKwh: number;
    unusedKwh: number;
    utilizationRate: number;
  };
}

export interface BuildingTypeAnalytics {
  buildingType: "household" | "school" | "business";
  buildingCount: number;
  deviceCount: number;
  demandKwh: number;
  consumptionKwh: number;
  averageConsumptionPerBuildingKwh: number;
  solarUsedKwh: number;
  gridEnergyKwh: number;
  generatorEnergyKwh: number;
  unmetDemandKwh: number;
  renewableShare: number;
  energyReliability: number;
  gridAvailability: number;
}

export interface BuildingTypesResponse {
  period: DashboardPeriod;
  dataSource: string;
  data: BuildingTypeAnalytics[];
}

export type AnalyticsPeriod =
  | "24h"
  | "7d"
  | "30d"
  | "90d";

export type BuildingType =
  | "household"
  | "school"
  | "business";

export interface EnergySource {
  name: string;
  energyKwh: number;
  renewable: boolean;
  percentage: number;
}

export interface SolarUtilization {
  generatedKwh: number;
  usedKwh: number;
  unusedKwh: number;
  utilizationRate: number;
}

export interface EnergySourcesResponse {
  period: AnalyticsPeriod;
  dataSource: string;
  totalConsumptionKwh: number;
  sources: EnergySource[];
  solarUtilization: SolarUtilization;
}

export interface BuildingTypeAnalytics {
  buildingType: BuildingType;
  buildingCount: number;
  deviceCount: number;
  demandKwh: number;
  consumptionKwh: number;
  averageConsumptionPerBuildingKwh: number;
  solarUsedKwh: number;
  gridEnergyKwh: number;
  generatorEnergyKwh: number;
  unmetDemandKwh: number;
  renewableShare: number;
  energyReliability: number;
  gridAvailability: number;
}

export interface BuildingTypesResponse {
  period: AnalyticsPeriod;
  dataSource: string;
  data: BuildingTypeAnalytics[];
}

export interface EnergyTrend {
  timestamp: string;

  demandKwh: number;
  consumptionKwh: number;
  peakDemandKw: number;

  solarGenerationKwh: number;
  solarUsedKwh: number;

  gridEnergyKwh: number;
  generatorEnergyKwh: number;

  unmetDemandKwh: number;

  gridAvailability: number | null;
  energyReliability: number | null;
}

export interface EnergyTrendsResponse {
  period: AnalyticsPeriod;

  aggregation:
    | "15 minutes"
    | "1 hour"
    | "1 day";

  dataSource: string;
  count: number;
  data: EnergyTrend[];
}

export interface AnalyticsSummaryResponse {
  period: AnalyticsPeriod;
  periodStart: string;
  periodEnd: string;
  dataSource: string;

  metrics: {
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
  };
}