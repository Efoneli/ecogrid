"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Leaf,
  Sun,
  Zap,
  ShieldCheck,
  SlidersHorizontal,
  Info,
  Loader2,
} from "lucide-react";

interface Metrics {
  demandKwh: number;
  consumptionKwh: number;
  solarGenerationKwh: number;
  solarUsedKwh: number;
  unusedSolarKwh: number;
  gridEnergyKwh: number;
  generatorEnergyKwh: number;
  unmetDemandKwh: number;
  renewableShare: number;
  energyReliability: number;
  solarUtilization: number;
  estimatedEmissionsKg: number;
}

interface ScenarioResponse {
  period: string;
  syntheticData: boolean;
  totalReadings: number;

  baseline: Metrics;
  scenario: Metrics;

  impact: {
    avoidedEmissionsKg: number;
    emissionsReductionPct: number | null;
    generatorEnergyAvoidedKwh: number;
    gridEnergyAvoidedKwh: number;
    unmetDemandReductionKwh: number;
    reliabilityImprovementPoints: number;
    renewableShareImprovementPoints: number;
  };
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/$/, "");

function format(value: number, decimals = 2) {
  return new Intl.NumberFormat("en-GB", {
    maximumFractionDigits: decimals,
  }).format(value);
}

const comparisonMetrics: {
  label: string;
  key: keyof Metrics;
  unit: string;
}[] = [
  {
    label: "Total energy demand",
    key: "demandKwh",
    unit: "kWh",
  },
  {
    label: "Energy consumed",
    key: "consumptionKwh",
    unit: "kWh",
  },
  {
    label: "Solar generation",
    key: "solarGenerationKwh",
    unit: "kWh",
  },
  {
    label: "Solar energy utilized",
    key: "solarUsedKwh",
    unit: "kWh",
  },
  {
    label: "Unused solar energy",
    key: "unusedSolarKwh",
    unit: "kWh",
  },
  {
    label: "Grid consumption",
    key: "gridEnergyKwh",
    unit: "kWh",
  },
  {
    label: "Generator consumption",
    key: "generatorEnergyKwh",
    unit: "kWh",
  },
  {
    label: "Unmet energy demand",
    key: "unmetDemandKwh",
    unit: "kWh",
  },
  {
    label: "Renewable energy share",
    key: "renewableShare",
    unit: "%",
  },
  {
    label: "Energy reliability",
    key: "energyReliability",
    unit: "%",
  },
  {
    label: "Solar utilization",
    key: "solarUtilization",
    unit: "%",
  },
  {
    label: "Estimated operational emissions",
    key: "estimatedEmissionsKg",
    unit: "kgCO₂e",
  },
];

export default function SustainabilityPage() {
  const [period, setPeriod] = useState("90d");
  const [multiplier, setMultiplier] = useState("2");

  const {
    data,
    isPending,
    isError,
    refetch,
  } = useQuery<ScenarioResponse>({
    queryKey: [
      "sustainability",
      period,
      multiplier,
    ],

    queryFn: async () => {
      const response = await fetch(
        `${API_URL}/sustainability/scenario` +
          `?period=${period}` +
          `&solarMultiplier=${multiplier}`,
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load sustainability analysis",
        );
      }

      return response.json();
    },
  });

  const cards = data
    ? [
        {
          title: "Estimated emissions avoided",
          value: `${format(
            data.impact.avoidedEmissionsKg,
          )} kg`,

          description:
            data.impact.emissionsReductionPct === null
              ? "No baseline emissions"
              : `${format(
                  data.impact.emissionsReductionPct,
                )}% reduction`,

          icon: Leaf,
          color: "bg-emerald-50 text-emerald-600",
        },
        {
          title: "Generator energy avoided",
          value: `${format(
            data.impact.generatorEnergyAvoidedKwh,
          )} kWh`,
          description:
            "Estimated reduction in generator dependency",
          icon: Zap,
          color: "bg-amber-50 text-amber-600",
        },
        {
          title: "Renewable energy share",
          value: `${format(
            data.scenario.renewableShare,
          )}%`,
          description: `${format(
            data.impact.renewableShareImprovementPoints,
          )} percentage-point improvement`,
          icon: Sun,
          color: "bg-blue-50 text-blue-600",
        },
        {
          title: "Energy reliability",
          value: `${format(
            data.scenario.energyReliability,
          )}%`,
          description: `${format(
            data.impact.unmetDemandReductionKwh,
          )} kWh of unmet demand recovered`,
          icon: ShieldCheck,
          color: "bg-emerald-50 text-emerald-600",
        },
      ]
    : [];

  return (
    <div className="space-y-6 p-6">

      <header className="flex items-center gap-4">
        <div className="rounded-xl bg-emerald-50 p-3">
          <Leaf className="h-6 w-6 text-emerald-700" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sustainability
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Renewable energy scenarios and community energy resilience.
          </p>
        </div>
      </header>

      <section className="flex gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-5 text-emerald-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />

        <div>
          <h2 className="text-sm font-semibold">
            Historical scenario simulation
          </h2>

          <p className="mt-1 text-sm">
            Explore how additional solar capacity could affect energy
            reliability, renewable utilization and estimated
            operational emissions using synthetic community data.
          </p>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-6">

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-emerald-600" />

          <h2 className="font-semibold">
            Scenario configuration
          </h2>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="space-y-2 text-sm">

            <span className="font-medium">
              Analysis period
            </span>

            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value)
              }
              className="w-full rounded-lg border bg-white p-3"
            >
              <option value="24h">24 hours</option>
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
              <option value="90d">90 days</option>
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="font-medium">
              Existing solar capacity
            </span>

            <select
              value={multiplier}
              onChange={(event) =>
                setMultiplier(event.target.value)
              }
              className="w-full rounded-lg border bg-white p-3"
            >
              <option value="1">
                Current capacity
              </option>

              <option value="1.5">
                Increase capacity by 50%
              </option>

              <option value="2">
                Double existing capacity
              </option>

              <option value="2.5">
                Increase capacity by 150%
              </option>

              <option value="3">
                Triple existing capacity
              </option>
            </select>
          </label>
        </div>
      </section>

      {isPending && (
        <div className="flex items-center justify-center gap-3 rounded-xl border bg-white p-16">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />

          <span className="text-sm text-slate-500">
            Calculating sustainability scenario...
          </span>
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center text-red-700">

          <p>Unable to load sustainability analysis.</p>

          <button
            onClick={() => refetch()}
            className="mt-3 font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-3">

                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <div
                      className={`rounded-lg p-2 ${card.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <p className="mt-5 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="rounded-xl border bg-white p-6">

            <h2 className="font-semibold">
              Community energy source comparison
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Distribution of supplied energy by source.
            </p>

            <div className="mt-7 space-y-7">
              {[
                {
                  label: "Historical baseline",
                  metrics: data.baseline,
                },
                {
                  label: "Solar expansion scenario",
                  metrics: data.scenario,
                },
              ].map(({ label, metrics }) => {
                const total =
                  metrics.consumptionKwh || 1;

                const sources = [
                  {
                    name: "Solar",
                    value: metrics.solarUsedKwh,
                    color: "bg-emerald-500",
                  },
                  {
                    name: "Grid",
                    value: metrics.gridEnergyKwh,
                    color: "bg-blue-500",
                  },
                  {
                    name: "Generator",
                    value: metrics.generatorEnergyKwh,
                    color: "bg-amber-500",
                  },
                ];

                return (
                  <div key={label}>
                    <p className="mb-3 text-sm font-medium">
                      {label}
                    </p>

                    <div className="flex h-9 overflow-hidden rounded-lg bg-slate-100">
                      {sources.map((source) => (
                        <div
                          key={source.name}
                          title={`${source.name}: ${format(
                            source.value,
                          )} kWh`}
                          className={source.color}
                          style={{
                            width: `${
                              (source.value / total) * 100
                            }%`,
                          }}
                        />
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                      {sources.map((source) => (
                        <span
                          key={source.name}
                          className="flex items-center gap-2"
                        >
                          <span
                            className={`h-3 w-3 rounded-full ${source.color}`}
                          />

                          {source.name}: {format(source.value)} kWh
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border bg-white">

            <div className="border-b p-6">

              <h2 className="font-semibold">
                Baseline versus sustainability scenario
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Based on {format(
                  data.totalReadings,
                  0,
                )} historical readings.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">

                  <tr>
                    <th className="p-4">Metric</th>
                    <th className="p-4">Baseline</th>
                    <th className="p-4">Scenario</th>
                  </tr>
                </thead>

                <tbody>
                  {comparisonMetrics.map((metric) => (
                    <tr
                      key={metric.key}
                      className="border-t"
                    >
                      <td className="p-4 font-medium">
                        {metric.label}
                      </td>

                      <td className="p-4 text-slate-600">
                        {format(
                          data.baseline[metric.key],
                        )}{" "}
                        {metric.unit}
                      </td>

                      <td className="p-4 font-semibold text-emerald-700">
                        {format(
                          data.scenario[metric.key],
                        )}{" "}
                        {metric.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">

            <h2 className="font-semibold">
              Research assumptions and limitations
            </h2>

            <ul className="mt-3 list-disc space-y-2 pl-5">

              <li>
                All measurements are based on synthetic
                smart meter data.
              </li>

              <li>
                Illustrative emission factors:
                grid energy = 0.45 kgCO₂e/kWh,
                generator energy = 0.80 kgCO₂e/kWh.
              </li>

              <li>
                Solar operational emissions are assumed
                to be zero.
              </li>

              <li>
                Additional solar energy prioritizes unmet demand,
                followed by generator and grid energy replacement.
              </li>

              <li>
                Battery storage, installation costs and
                lifecycle emissions are excluded.
              </li>

              <li>
                Results represent hypothetical scenarios,
                not measured environmental impact.
              </li>

            </ul>
          </section>
        </>
      )}
    </div>
  );
}