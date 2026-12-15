"use client";

import { useQuery } from "@tanstack/react-query";
import type {
  SmartMeter,
  MeterReadingsResponse,
  DeviceDataSource,
} from "@/types/devices";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:4000/api"
).replace(/\/$/, "");

async function fetchDeviceData<T>(
  endpoint: string
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Device request failed: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export function useDevices() {
  return useQuery({
    queryKey: ["devices"],
    queryFn: () =>
      fetchDeviceData<SmartMeter[]>("/devices"),
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useDevice(id: string) {
  return useQuery({
    queryKey: ["devices", id],
    queryFn: () =>
      fetchDeviceData<SmartMeter>(
        `/devices/${encodeURIComponent(id)}`
      ),
    enabled: Boolean(id),
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useDeviceReadings(
  id: string,
  source: DeviceDataSource = "historical_simulation",
  limit = 96
) {
  return useQuery({
    queryKey: ["devices", id, "readings", source, limit],

    queryFn: () => {
      const params = new URLSearchParams({
        source,
        limit: String(limit),
      });

      return fetchDeviceData<MeterReadingsResponse>(
        `/devices/${encodeURIComponent(id)}/readings?${params}`
      );
    },

    enabled: Boolean(id),

    staleTime:
      source === "historical_simulation"
        ? 5 * 60 * 1000
        : 10_000,

    refetchInterval:
      source === "live_simulation"
        ? 15_000
        : false,
  });
}