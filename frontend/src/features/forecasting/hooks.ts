
"use client";

import { useQuery } from "@tanstack/react-query";
import { forecastingApi } from "./api";

const STALE_TIME = 5 * 60 * 1000;

export const forecastingKeys = {
  all: ["forecasting"] as const,

  summary: () =>
    [...forecastingKeys.all, "summary"] as const,

  predictions: () =>
    [...forecastingKeys.all, "predictions"] as const,

  models: () =>
    [...forecastingKeys.all, "models"] as const,

  features: () =>
    [...forecastingKeys.all, "features"] as const,

  evaluation: (window: number) =>
    [
      ...forecastingKeys.all,
      "evaluation",
      window,
    ] as const,

  validation: () =>
    [...forecastingKeys.all, "validation"] as const,
};

export function useForecastSummary() {
  return useQuery({
    queryKey: forecastingKeys.summary(),
    queryFn: ({ signal }) =>
      forecastingApi.getSummary(signal),
    staleTime: STALE_TIME,
  });
}

export function useForecastPredictions() {
  return useQuery({
    queryKey: forecastingKeys.predictions(),
    queryFn: ({ signal }) =>
      forecastingApi.getPredictions(signal),
    staleTime: STALE_TIME,
  });
}

export function useForecastModels() {
  return useQuery({
    queryKey: forecastingKeys.models(),
    queryFn: ({ signal }) =>
      forecastingApi.getModels(signal),
    staleTime: STALE_TIME,
  });
}

export function useForecastFeatures() {
  return useQuery({
    queryKey: forecastingKeys.features(),
    queryFn: ({ signal }) =>
      forecastingApi.getFeatures(signal),
    staleTime: STALE_TIME,
  });
}

export function useForecastEvaluation(window = 1) {
  return useQuery({
    queryKey: forecastingKeys.evaluation(window),
    queryFn: ({ signal }) =>
      forecastingApi.getEvaluation(window, signal),
    staleTime: STALE_TIME,
  });
}

export function useForecastValidation() {
  return useQuery({
    queryKey: forecastingKeys.validation(),
    queryFn: ({ signal }) =>
      forecastingApi.getValidation(signal),
    staleTime: STALE_TIME,
  });
}
