
"use client";

import { useEffect, useRef } from "react";

import {
  X,
  ShieldAlert,
  Loader2,
} from "lucide-react";

import { useAnomalyDetail } from "../hooks";

import {
  formatDateTime,
  severityClass,
} from "../utils";

export function AnomalyDetailPanel({
  id,
  onClose,
}: {
  id: number | null;
  onClose: () => void;
}) {
  const query = useAnomalyDetail(id);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (id !== null && !dialog?.open) {
      dialog?.showModal();
    }

    if (id === null && dialog?.open) {
      dialog.close();
    }
  }, [id]);

  const data = query.data;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-xl overflow-y-auto border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/40"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ShieldAlert size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Anomaly details
            </h2>

            <p className="text-xs text-slate-500">
              Historical simulation record
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close anomaly details"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      {query.isLoading && (
        <div className="flex justify-center p-16">
          <Loader2 className="animate-spin text-emerald-600" />
        </div>
      )}

      {query.isError && (
        <div className="p-6 text-sm text-red-600">
          Unable to load anomaly details.

          <button
            onClick={() => query.refetch()}
            className="ml-2 underline"
          >
            Retry
          </button>
        </div>
      )}

      {data && (
        <div className="space-y-6 p-6">
          <div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ${severityClass(data.severity)}`}
            >
              {data.severity} severity
            </span>

            <h3 className="mt-4 text-xl font-semibold text-slate-900">
              {data.anomalyType}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {data.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              ["Device", data.deviceId],
              ["Building", data.buildingName],
              ["Model score", data.anomalyScore?.toFixed(6) ?? "—"],
              ["Reading time", formatDateTime(data.timestamp)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 p-4"
              >
                <p className="text-xs text-slate-500">
                  {label}
                </p>

                <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Simulation ground truth
            </p>

            <p className="mt-2 text-sm text-slate-600">
              {data.injectedAnomaly
                ? "This reading contains an injected synthetic anomaly."
                : "This reading was not labelled as an injected anomaly."}
            </p>
          </div>

          <section>
            <h3 className="mb-4 font-semibold text-slate-900">
              Electrical measurements
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Voltage", data.reading.voltageV, "V"],
                ["Current", data.reading.currentA, "A"],
                ["Power factor", data.reading.powerFactor, ""],
                ["Active power", data.reading.activePowerKw, "kW"],
                ["Demand", data.reading.demandKw, "kW"],
                ["Temperature", data.reading.temperatureC, "°C"],
                ["Consumption", data.reading.consumptionKwh, "kWh"],
                ["Solar energy used", data.reading.solarUsedKwh, "kWh"],
                ["Grid energy", data.reading.gridEnergyKwh, "kWh"],
                ["Generator energy", data.reading.generatorEnergyKwh, "kWh"],
                ["Unmet demand", data.reading.unmetDemandKwh, "kWh"],
              ].map(([label, value, unit]) => (
                <div
                  key={String(label)}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {Number(value).toFixed(2)}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {unit}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-sm text-slate-600">
              Grid status:{" "}
              <strong>
                {data.reading.gridAvailable
                  ? "Available"
                  : "Unavailable"}
              </strong>
            </p>
          </section>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
            {data.interpretation}
          </div>
        </div>
      )}
    </dialog>
  );
}
