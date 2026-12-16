
import type {
  ForecastSummary,
  ForecastPredictions,
  ForecastModels,
  ForecastFeatures,
  ForecastEvaluation,
  ForecastValidation,
} from "./types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

async function fetchForecasting<T>(
  endpoint: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}/forecasting/${endpoint}`,
    {
      method: "GET",
      signal,
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Forecasting request failed: ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

export const forecastingApi = {
  getSummary: (signal?: AbortSignal) =>
    fetchForecasting<ForecastSummary>(
      "summary",
      signal,
    ),

  getPredictions: (signal?: AbortSignal) =>
    fetchForecasting<ForecastPredictions>(
      "predictions",
      signal,
    ),

  getModels: (signal?: AbortSignal) =>
    fetchForecasting<ForecastModels>(
      "models",
      signal,
    ),

  getFeatures: (signal?: AbortSignal) =>
    fetchForecasting<ForecastFeatures>(
      "features",
      signal,
    ),

  getEvaluation: (
    window = 1,
    signal?: AbortSignal,
  ) =>
    fetchForecasting<ForecastEvaluation>(
      `evaluation?window=${window}`,
      signal,
    ),

  getValidation: (signal?: AbortSignal) =>
    fetchForecasting<ForecastValidation>(
      "validation",
      signal,
    ),
};
