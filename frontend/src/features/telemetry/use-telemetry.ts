"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

import type {
  MqttStatus,
  TelemetryStats,
  LatestTelemetryResponse,
} from "@/types/telemetry";

const REFRESH_INTERVAL =
  Number(
    process.env.NEXT_PUBLIC_TELEMETRY_REFRESH_MS
  ) || 5000;

export function useMqttStatus() {
  return useQuery({
    queryKey: ["telemetry", "mqtt-status"],

    queryFn: async () => {
      const { data } = await api.get<MqttStatus>(
        "/telemetry/mqtt/status"
      );

      return data;
    },

    refetchInterval: REFRESH_INTERVAL,
    staleTime: 0,
  });
}

export function useTelemetryStats() {
  return useQuery({
    queryKey: ["telemetry", "stats"],

    queryFn: async () => {
      const { data } =
        await api.get<TelemetryStats>(
          "/telemetry/stats"
        );

      return data;
    },

    refetchInterval: REFRESH_INTERVAL,
    staleTime: 0,
  });
}

export function useLatestTelemetry() {
  return useQuery({
    queryKey: ["telemetry", "latest"],

    queryFn: async () => {
      const { data } =
        await api.get<LatestTelemetryResponse>(
          "/telemetry/latest"
        );

      return data;
    },

    refetchInterval: REFRESH_INTERVAL,
    staleTime: 0,
  });
}