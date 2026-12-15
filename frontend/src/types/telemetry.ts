export interface MqttStatus {
  enabled: boolean;
  connected: boolean;
  subscribed: boolean;
  broker: string;
  receivedMessages: number;
  insertedMessages: number;
  duplicateMessages: number;
  rejectedMessages: number;
  lastMessageAt: string | null;
}

export interface TelemetryStats {
  dataSource: string;
  totalReadings: number;
  reportingDevices: number;
  lastReceivedAt: string | null;
  simulationStart: string | null;
  simulationEnd: string | null;

  devices: {
    total: number;
    online: number;
    offline: number;
    inactive: number;
  };
}

export interface TelemetryReading {
  deviceId: string;
  buildingName: string;

  buildingType:
    | "household"
    | "school"
    | "business";

  timestamp: string;
  receivedAt: string;
  lastSeenAt: string | null;

  voltageV: number;
  currentA: number;
  activePowerKw: number;
  demandKw: number;
  consumptionKwh: number;
  solarUsedKwh: number;

  gridAvailable: boolean;
  isAnomaly: boolean;
}

export interface LatestTelemetryResponse {
  dataSource: string;
  count: number;
  data: TelemetryReading[];
}


export interface MqttStatusResponse {
  enabled: boolean;
  connected: boolean;
  subscribed: boolean;
  broker: string;
  receivedMessages: number;
  insertedMessages: number;
  duplicateMessages: number;
  rejectedMessages: number;
  lastMessageAt: string | null;
}

export interface TelemetryStatsResponse {
  dataSource: string;
  totalReadings: number;
  reportingDevices: number;
  lastReceivedAt: string | null;
  simulationStart: string | null;
  simulationEnd: string | null;

  devices: {
    total: number;
    online: number;
    offline: number;
    inactive: number;
  };
}

export interface LatestTelemetryReading {
  deviceId: string;
  buildingName: string;
  buildingType: "household" | "school" | "business";

  timestamp: string;
  receivedAt: string;
  lastSeenAt: string | null;

  voltageV: number;
  currentA: number;
  activePowerKw: number;
  demandKw: number;
  consumptionKwh: number;
  solarUsedKwh: number;

  gridAvailable: boolean;
  isAnomaly: boolean;
}

export interface LatestTelemetryResponse {
  dataSource: string;
  count: number;
  data: LatestTelemetryReading[];
}