"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

import type {
  MqttStatusResponse,
  TelemetryStatsResponse,
  LatestTelemetryResponse,
} from "@/types/telemetry";

const REFRESH_INTERVAL = 5000;

export function useMqttStatus(autoRefresh = true) {
  return useQuery({
    queryKey: ["telemetry", "mqtt-status"],

    queryFn: async () => {
      const { data } = await api.get<MqttStatusResponse>(
        "/telemetry/mqtt/status"
      );

      return data;
    },

    refetchInterval: autoRefresh
      ? REFRESH_INTERVAL
      : false,

    refetchOnWindowFocus: autoRefresh,
    refetchOnReconnect: autoRefresh,
  });
}

export function useTelemetryStats(autoRefresh = true) {
  return useQuery({
    queryKey: ["telemetry", "stats"],

    queryFn: async () => {
      const { data } = await api.get<TelemetryStatsResponse>(
        "/telemetry/stats"
      );

      return data;
    },

    refetchInterval: autoRefresh
      ? REFRESH_INTERVAL
      : false,

    refetchOnWindowFocus: autoRefresh,
    refetchOnReconnect: autoRefresh,
  });
}

export function useLatestTelemetry(autoRefresh = true) {
  return useQuery({
    queryKey: ["telemetry", "latest"],

    queryFn: async () => {
      const { data } = await api.get<LatestTelemetryResponse>(
        "/telemetry/latest"
      );

      return data;
    },

    refetchInterval: autoRefresh
      ? REFRESH_INTERVAL
      : false,

    refetchOnWindowFocus: autoRefresh,
    refetchOnReconnect: autoRefresh,
  });
}