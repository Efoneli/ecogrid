"use client";

import {
  CircleAlert,
  RefreshCw,
} from "lucide-react";

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({
  message = "Unable to retrieve EcoGrid data.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-border bg-white p-8 text-center">
      <div className="rounded-full bg-red-50 p-4 text-red-500">
        <CircleAlert size={30} />
      </div>

      <h2 className="mt-4 text-lg font-semibold">
        Something went wrong
      </h2>

      <p className="mt-2 text-sm text-muted">
        {message}
      </p>

      <button
        onClick={onRetry}
        className="mt-5 flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
      >
        <RefreshCw size={16} />
        Try again
      </button>
    </div>
  );
}