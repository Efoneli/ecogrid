import {
  BookOpen,
  Database,
  Cpu,
  Activity,
  BarChart3,
  Leaf,
} from "lucide-react";

const forecastingModels = [
  ["Persistence", "1.9979", "2.6224", "0.9825"],
  ["Linear Regression", "1.2032", "1.7735", "0.9920"],
  ["Random Forest", "0.9949", "1.5128", "0.9942"],
];

const dayAheadModels = [
  ["Persistence", "20.4876", "27.3759"],
  ["Daily Seasonal Naive", "4.3223", "9.4082"],
  ["Weekly Seasonal Naive", "1.2823", "1.9664"],
  ["Random Forest", "0.9730", "1.4834"],
];

const anomalyModels = [
  ["Z-score", "39.37%", "58.48%", "0.4706"],
  ["Isolation Forest", "62.50%", "35.09%", "0.4494"],
  ["Contextual Z-score", "27.13%", "50.29%", "0.3525"],
  [
    "Contextual Isolation Forest",
    "92.78%",
    "52.63%",
    "0.6716",
  ],
];

const overview = [
  {
    title: "Synthetic readings",
    value: "207,360",
    icon: Database,
  },
  {
    title: "Virtual smart meters",
    value: "24",
    icon: Cpu,
  },
  {
    title: "Simulation period",
    value: "90 days",
    icon: Activity,
  },
  {
    title: "Day-ahead forecast RMSE",
    value: "1.48 kW",
    icon: BarChart3,
  },
];

function ResearchTable({
  title,
  description,
  headers,
  rows,
  selected,
}: {
  title: string;
  description: string;
  headers: string[];
  rows: string[][];
  selected: string;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-6">
        <h2 className="font-semibold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              {headers.map((header) => (
                <th key={header} className="p-4">
                  {header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row[0]}
                className={`border-t border-slate-100 ${
                  row[0] === selected
                    ? "bg-emerald-50 font-medium text-emerald-800"
                    : "text-slate-700"
                }`}
              >
                {row.map((value, index) => (
                  <td key={index} className="p-4">
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function ResearchPage() {
  return (
    <div className="space-y-6 p-6">
      <header className="flex items-center gap-4">
        <div className="rounded-xl bg-emerald-50 p-3">
          <BookOpen className="h-6 w-6 text-emerald-700" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Research & Experiments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Methodology, experimental findings and research limitations.
          </p>
        </div>
      </header>

      <section className="rounded-xl bg-emerald-950 p-8 text-white">
        <p className="text-sm font-medium text-emerald-300">
          EcoGrid Research Prototype
        </p>

        <h2 className="mt-3 max-w-3xl text-3xl font-bold leading-tight">
          IoT and Machine Learning for Sustainable
          Community Energy Management
        </h2>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-emerald-100">
          EcoGrid investigates how Internet of Things communication,
          smart meter data, predictive analytics and machine learning
          can support intelligent energy management in a simulated
          Nigerian community.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overview.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-4 inline-flex rounded-lg bg-emerald-50 p-2">
                <Icon className="h-5 w-5 text-emerald-600" />
              </div>

              <p className="text-sm text-slate-500">
                {item.title}
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold">
          Research objectives
        </h2>

        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-slate-600">
          <li>
            Investigate IoT-enabled community energy monitoring
            using MQTT and virtual smart meters.
          </li>

          <li>
            Compare statistical and machine learning approaches
            to short-term energy demand forecasting.
          </li>

          <li>
            Evaluate contextual anomaly detection for
            smart meter measurements.
          </li>

          <li>
            Explore potential benefits of renewable energy
            expansion for community energy resilience.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold">
          Experimental methodology
        </h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            [
              "Data simulation",
              "24 virtual devices, 15-minute sampling and 90 days of measurements.",
            ],
            [
              "Data engineering",
              "Dataset validation, chronological splitting and feature engineering.",
            ],
            [
              "Model development",
              "Statistical baselines, Random Forest and Isolation Forest.",
            ],
            [
              "Evaluation",
              "Forecast backtesting, classification metrics and scenario analysis.",
            ],
          ].map(([title, description], index) => (
            <div
              key={title}
              className="rounded-lg bg-slate-50 p-4"
            >
              <span className="text-xs font-semibold text-emerald-600">
                STAGE {index + 1}
              </span>

              <h3 className="mt-2 font-semibold">
                {title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <ResearchTable
        title="15-minute demand forecasting"
        description="Rolling one-step-ahead test results."
        headers={["Model", "MAE (kW)", "RMSE (kW)", "R²"]}
        rows={forecastingModels}
        selected="Random Forest"
      />

      <ResearchTable
        title="24-hour recursive demand forecasting"
        description="1,152 predictions across 12 non-overlapping backtesting windows."
        headers={["Model", "MAE (kW)", "RMSE (kW)"]}
        rows={dayAheadModels}
        selected="Random Forest"
      />

      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-900">
        Random Forest achieved a 24.56% lower day-ahead RMSE
        than the weekly seasonal naive baseline. Strong weekly
        seasonality in the synthetic dataset contributes
        substantially to this performance.
      </div>

      <ResearchTable
        title="Smart meter anomaly detection"
        description="Test results, including an exploratory contextual feature engineering experiment."
        headers={["Model", "Precision", "Recall", "F1-score"]}
        rows={anomalyModels}
        selected="Contextual Isolation Forest"
      />

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-emerald-600" />

          <h2 className="font-semibold">
            Sustainability scenario findings
          </h2>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Recorded 90-day scenario with existing solar
          capacity doubled.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Estimated emissions avoided", "3,936.08 kgCO₂e"],
            ["Generator energy avoided", "1,212.49 kWh"],
            ["Renewable energy share", "20.13%"],
            ["Energy reliability", "98.38%"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg bg-emerald-50 p-4"
            >
              <p className="text-xs text-emerald-800">
                {label}
              </p>

              <p className="mt-2 text-xl font-bold text-emerald-900">
                {value}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-6 text-slate-500">
          These results use illustrative emission factors and
          a synthetic energy allocation scenario. They are not
          measured environmental impacts.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold">
          Research limitations
        </h2>

        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-slate-600">
          <li>
            All smart meter measurements are synthetic.
          </li>

          <li>
            Demand forecasting performance benefits from
            strong simulated weekly seasonality.
          </li>

          <li>
            Contextual anomaly detection reused a previously
            inspected test period.
          </li>

          <li>
            The selected anomaly detection model missed
            81 of 171 injected test anomalies.
          </li>

          <li>
            Emission factors are illustrative rather than
            geographically validated.
          </li>

          <li>
            Results require independent validation using
            physical devices and real-world energy data.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold">
          Future research directions
        </h2>

        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm text-slate-600">
          <li>Physical IoT smart meter integration.</li>
          <li>Independent real-world model evaluation.</li>
          <li>Edge computing and distributed processing.</li>
          <li>Battery storage and microgrid optimization.</li>
          <li>Scaling to multiple urban communities.</li>
        </ul>
      </section>
    </div>
  );
}