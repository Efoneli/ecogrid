"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

import type {
  AnalyticsPeriod,
  EnergySourcesResponse,
  BuildingTypesResponse,
  EnergyTrendsResponse,
AnalyticsSummaryResponse,
} from "@/types/analytics";

export function useEnergySources(
  period: AnalyticsPeriod = "24h"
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

    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useBuildingTypes(
  period: AnalyticsPeriod = "24h"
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

    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useEnergyTrends(
  period: AnalyticsPeriod = "24h"
) {
  return useQuery({
    queryKey: ["analytics", "trends", period],

    queryFn: async () => {
      const { data } =
        await api.get<EnergyTrendsResponse>(
          "/analytics/trends",
          {
            params: { period },
          }
        );

      return data;
    },

    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useAnalyticsSummary(
  period: AnalyticsPeriod = "24h"
) {
  return useQuery({
    queryKey: ["analytics", "summary", period],

    queryFn: async () => {
      const { data } =
        await api.get<AnalyticsSummaryResponse>(
          "/dashboard/summary",
          {
            params: { period },
          }
        );

      return data;
    },

    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}