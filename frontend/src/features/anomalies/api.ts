
import type {
  AnomalySummary,
  AnomalyFilters,
  AnomalyRecordsResponse,
  AnomalyTrendsResponse,
  AnomalyDistributionResponse,
  AnomalyModelsResponse,
  AnomalyEvaluationResponse,
  AnomalyDevicesResponse,
  AnomalyDetail,
} from "./types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/+$/, "");

async function request<T>(
  endpoint: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}/anomalies${endpoint}`,
    {
      signal,
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Anomaly API request failed: ${response.status}`,
    );
  }

  return response.json() as Promise<T>;
}

export const anomaliesApi = {
  summary: (signal?: AbortSignal) =>
    request<AnomalySummary>(
      "/summary",
      signal,
    ),

  records: (
    filters: AnomalyFilters = {},
    signal?: AbortSignal,
  ) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ""
        ) {
          params.set(key, String(value));
        }
      },
    );

    const query = params.toString();

    return request<AnomalyRecordsResponse>(
      query ? `?${query}` : "",
      signal,
    );
  },

  trends: (signal?: AbortSignal) =>
    request<AnomalyTrendsResponse>(
      "/trends",
      signal,
    ),

  distribution: (signal?: AbortSignal) =>
    request<AnomalyDistributionResponse>(
      "/distribution",
      signal,
    ),

  models: (signal?: AbortSignal) =>
    request<AnomalyModelsResponse>(
      "/models",
      signal,
    ),

  evaluation: (signal?: AbortSignal) =>
    request<AnomalyEvaluationResponse>(
      "/evaluation",
      signal,
    ),

  devices: (signal?: AbortSignal) =>
    request<AnomalyDevicesResponse>(
      "/devices",
      signal,
    ),

  detail: (
    id: number,
    signal?: AbortSignal,
  ) =>
    request<AnomalyDetail>(
      `/${id}`,
      signal,
    ),
};
