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