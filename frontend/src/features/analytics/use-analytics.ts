"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { DashboardPeriod } from "@/types/dashboard";

import type {
  EnergySourcesResponse,
  BuildingTypesResponse,
} from "@/types/analytics";

export function useEnergySources(
  period: DashboardPeriod = "24h"
) {
  return useQuery({
    queryKey: ["analytics", "sources", period],

    queryFn: async () => {
      const { data } =
        await api.get<EnergySourcesResponse>(
          "/analytics/sources",
          {
            params: { period },
          }
        );

      return data;
    },
  });
}

export function useBuildingTypes(
  period: DashboardPeriod = "24h"
) {
  return useQuery({
    queryKey: ["analytics", "building-types", period],

    queryFn: async () => {
      const { data } =
        await api.get<BuildingTypesResponse>(
          "/analytics/building-types",
          {
            params: { period },
          }
        );

      return data;
    },
  });
}