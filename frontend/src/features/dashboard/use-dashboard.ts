"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

import type {
  DashboardPeriod,
  DashboardSummary,
} from "@/types/dashboard";

export function useDashboardSummary(
  period: DashboardPeriod = "24h"
) {
  return useQuery({
    queryKey: ["dashboard", "summary", period],

    queryFn: async () => {
      const { data } =
        await api.get<DashboardSummary>(
          "/dashboard/summary",
          {
            params: { period },
          }
        );

      return data;
    },
  });
}