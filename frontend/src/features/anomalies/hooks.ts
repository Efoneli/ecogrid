
"use client";

import {
  useQuery,
  keepPreviousData,
} from "@tanstack/react-query";

import { anomaliesApi } from "./api";

import type {
  AnomalyFilters,
} from "./types";

export const anomalyKeys = {
  all: ["anomalies"] as const,

  summary: () =>
    [...anomalyKeys.all, "summary"] as const,

  records: (filters: AnomalyFilters) =>
    [
      ...anomalyKeys.all,
      "records",
      filters,
    ] as const,

  trends: () =>
    [...anomalyKeys.all, "trends"] as const,

  distribution: () =>
    [
      ...anomalyKeys.all,
      "distribution",
    ] as const,

  models: () =>
    [...anomalyKeys.all, "models"] as const,

  evaluation: () =>
    [
      ...anomalyKeys.all,
      "evaluation",
    ] as const,

  devices: () =>
    [...anomalyKeys.all, "devices"] as const,

  detail: (id: number | null) =>
    [
      ...anomalyKeys.all,
      "detail",
      id,
    ] as const,
};

const STALE_TIME = 5 * 60 * 1000;

export function useAnomalySummary() {
  return useQuery({
    queryKey: anomalyKeys.summary(),
    queryFn: ({ signal }) =>
      anomaliesApi.summary(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyRecords(
  filters: AnomalyFilters,
) {
  return useQuery({
    queryKey: anomalyKeys.records(filters),

    queryFn: ({ signal }) =>
      anomaliesApi.records(filters, signal),

    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
  });
}

export function useAnomalyTrends() {
  return useQuery({
    queryKey: anomalyKeys.trends(),
    queryFn: ({ signal }) =>
      anomaliesApi.trends(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyDistribution() {
  return useQuery({
    queryKey: anomalyKeys.distribution(),
    queryFn: ({ signal }) =>
      anomaliesApi.distribution(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyModels() {
  return useQuery({
    queryKey: anomalyKeys.models(),
    queryFn: ({ signal }) =>
      anomaliesApi.models(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyEvaluation() {
  return useQuery({
    queryKey: anomalyKeys.evaluation(),
    queryFn: ({ signal }) =>
      anomaliesApi.evaluation(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyDevices() {
  return useQuery({
    queryKey: anomalyKeys.devices(),
    queryFn: ({ signal }) =>
      anomaliesApi.devices(signal),
    staleTime: STALE_TIME,
  });
}

export function useAnomalyDetail(
  id: number | null,
) {
  return useQuery({
    queryKey: anomalyKeys.detail(id),

    queryFn: ({ signal }) => {
      if (id === null) {
        throw new Error("Missing anomaly ID");
      }

      return anomaliesApi.detail(id, signal);
    },

    enabled: id !== null,
    staleTime: STALE_TIME,
  });
}
