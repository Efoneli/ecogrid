"use client";

import { useState } from "react";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useForecastEvaluation } from "../hooks";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function BacktestChart() {
  const [window, setWindow] = useState(1);
  const [showBaselines, setShowBaselines] = useState(true);

  const query = useForecastEvaluation(window);

  const data = query.data;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Forecast Backtesting
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Actual demand versus predicted demand on unseen historical
            observations.
          </p>
        </div>

        <select
          aria-label="Backtest window"
          value={window}
          onChange={(event) => setWindow(Number(event.target.value))}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500"
        >
          {Array.from(
            { length: data?.testWindows ?? window },
            (_, index) => index + 1,
          ).map((item) => (
            <option key={item} value={item}>
              Window {item}
            </option>
          ))}
        </select>
      </div>

      <label className="mt-5 flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={showBaselines}
          onChange={(event) => setShowBaselines(event.target.checked)}
          className="accent-emerald-600"
        />
        Show seasonal baselines
      </label>

      {query.isPending ? (
        <div className="mt-5 h-[320px] animate-pulse rounded-xl bg-slate-100" />
      ) : query.isError ? (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Unable to load backtesting data.
          <button
            onClick={() => query.refetch()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : data ? (
        <>
          <div className="mt-5 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.backtest}>
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(value) => formatter.format(new Date(value))}
                  tick={{ fontSize: 11 }}
                  minTickGap={30}
                  tickLine={false}
                />

                <YAxis
                  unit=" kW"
                  width={65}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                />

                <Tooltip
                  labelFormatter={(value) => {
                    if (
                      typeof value !== "string" &&
                      typeof value !== "number"
                    ) {
                      return "—";
                    }

                    const date = new Date(value);

                    if (Number.isNaN(date.getTime())) {
                      return "Invalid timestamp";
                    }

                    return `${formatter.format(date)} WAT`;
                  }}
                />

                <Legend wrapperStyle={{ fontSize: 12 }} />

                <Line
                  type="monotone"
                  dataKey="actualKw"
                  name="Actual demand"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />

                <Line
                  type="monotone"
                  dataKey="modelKw"
                  name={data.model}
                  stroke="#059669"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                  isAnimationActive={false}
                />

                {showBaselines && (
                  <>
                    <Line
                      dataKey="dailyNaiveKw"
                      name="Daily seasonal naive"
                      stroke="#2563eb"
                      strokeDasharray="4 4"
                      dot={false}
                      isAnimationActive={false}
                    />

                    <Line
                      dataKey="weeklyNaiveKw"
                      name="Weekly seasonal naive"
                      stroke="#d97706"
                      strokeDasharray="3 3"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap gap-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>
              Window {data.selectedWindow} of {data.testWindows}
            </span>

            <span>{data.backtest.length} observations</span>

            <span>
              {data.evaluatedPredictions.toLocaleString()} total evaluated
              predictions
            </span>
          </div>
        </>
      ) : null}
    </section>
  );
}
