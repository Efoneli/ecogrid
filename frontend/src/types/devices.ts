export type BuildingType =
  | "household"
  | "school"
  | "business";

export type DeviceStatus =
  | "online"
  | "offline"
  | "inactive";

export type DeviceDataSource =
  | "historical_simulation"
  | "live_simulation";

export interface DeviceConfiguration {
  baseLoadKw: number;
  peakLoadKw: number;
  hasSolar: boolean;
  solarCapacityKw: number;
  hasGenerator: boolean;
}

export interface DeviceLatestReading {
  timestamp: string;
  activePowerKw: number;
  demandKw: number;
  voltageV: number;
  currentA: number;
  powerFactor: number;
  temperatureC: number;
  gridAvailable: boolean;
  isAnomaly: boolean;
  dataSource: DeviceDataSource;
}

export interface SmartMeter {
  id: string;
  buildingId: string;
  buildingName: string;
  buildingType: BuildingType;
  status: DeviceStatus;
  lastSeenAt: string | null;
  configuration: DeviceConfiguration;
  latestReading: DeviceLatestReading | null;
}

export interface MeterFilters {
  search: string;
  buildingType: BuildingType | "all";
  status: DeviceStatus | "all";
  energySource: "all" | "solar" | "generator";
}

export interface MeterReading {
  timestamp: string;
  voltageV: number;
  currentA: number;
  powerFactor: number;
  activePowerKw: number;
  demandKw: number;
  demandKwh: number;
  consumptionKwh: number;
  solarGenerationKwh: number;
  solarUsedKwh: number;
  gridEnergyKwh: number;
  generatorEnergyKwh: number;
  unmetDemandKwh: number;
  temperatureC: number;
  gridAvailable: boolean;
  isAnomaly: boolean;
}

export interface MeterReadingsResponse {
  deviceId: string;
  dataSource: DeviceDataSource;
  count: number;
  data: MeterReading[];
}

export interface MeterEnergySummary {
  totalDemandKwh: number;
  totalConsumptionKwh: number;
  totalSolarGenerationKwh: number;
  totalSolarUsedKwh: number;
  totalGridEnergyKwh: number;
  totalGeneratorEnergyKwh: number;
  totalUnmetDemandKwh: number;
  peakDemandKw: number;
  renewableShare: number | null;
  energyReliability: number | null;
  gridAvailability: number | null;
  averageVoltage: number | null;
  anomalyCount: number;
}