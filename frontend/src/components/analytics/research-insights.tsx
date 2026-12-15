import {
  Lightbulb,
  Sun,
  Building2,
  ShieldCheck,
} from "lucide-react";

import type {
  AnalyticsSummaryResponse,
  EnergySourcesResponse,
  BuildingTypesResponse,
} from "@/types/analytics";

import { formatNumber } from "@/lib/utils";

interface ResearchInsightsProps {
  summary: AnalyticsSummaryResponse;
  sources: EnergySourcesResponse;
  buildings: BuildingTypesResponse;
}

export function ResearchInsights({
  summary,
  sources,
  buildings,
}: ResearchInsightsProps) {
  const metrics = summary.metrics;

  const highestConsumer = [...buildings.data]
    .sort(
      (a, b) =>
        b.averageConsumptionPerBuildingKwh -
        a.averageConsumptionPerBuildingKwh
    )[0];

  const insights = [
    {
      title: "Energy Security",
      icon: ShieldCheck,

      description:
        `The community fulfilled ${
          formatNumber(metrics.energyReliability)
        }% of simulated energy demand, while grid availability was ${
          formatNumber(metrics.gridAvailability)
        }%.`,
    },

    {
      title: "Renewable Energy Opportunity",
      icon: Sun,

      description:
        `${
          formatNumber(
            sources.solarUtilization.unusedKwh
          )
        } kWh of generated solar energy remained unused. This provides a basis for investigating storage and demand-shifting scenarios.`,
    },

    {
      title: "Building Consumption Patterns",
      icon: Building2,

      description: highestConsumer
        ? `The ${highestConsumer.buildingType} category recorded the highest average consumption per building at ${
            formatNumber(
              highestConsumer
                .averageConsumptionPerBuildingKwh
            )
          } kWh during the selected period.`
        : "Insufficient building data for comparison.",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <Lightbulb
          size={21}
          className="text-primary"
        />

        <h2 className="font-semibold">
          Research Insights
        </h2>
      </div>

      <p className="mt-1 text-xs text-muted">
        Automatically generated descriptive observations
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {insights.map((insight) => {
          const Icon = insight.icon;

          return (
            <div
              key={insight.title}
              className="rounded-lg border border-border p-4"
            >
              <Icon
                size={22}
                className="text-primary"
              />

              <h3 className="mt-3 text-sm font-semibold">
                {insight.title}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                {insight.description}
              </p>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] text-muted">
        These observations are derived from synthetic
        simulation data and do not establish real-world
        causal relationships.
      </p>
    </section>
  );
}