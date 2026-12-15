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