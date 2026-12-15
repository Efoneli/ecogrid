import { BrainCircuit } from "lucide-react";

export default function ForecastingPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">
        Energy Forecasting
      </h1>

      <p className="mt-2 text-sm text-muted">
        Machine learning-powered energy demand
        forecasting.
      </p>

      <div className="mt-6 flex min-h-72 flex-col items-center justify-center rounded-xl border border-border bg-white p-8">
        <BrainCircuit
          size={45}
          className="text-primary"
        />

        <h2 className="mt-4 font-semibold">
          Module under development
        </h2>

        <p className="mt-2 text-sm text-muted">
          Forecasting models will be integrated
          during the machine learning phase.
        </p>
      </div>
    </div>
  );
}