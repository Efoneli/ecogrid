export function LoadingState() {
  return (
    <div
      className="space-y-6 animate-pulse"
      role="status"
      aria-label="Loading dashboard"
    >
      <div className="h-8 w-64 rounded bg-gray-200" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-xl border border-border bg-white p-5"
          >
            <div className="h-4 w-28 rounded bg-gray-200" />

            <div className="mt-5 h-8 w-24 rounded bg-gray-200" />

            <div className="mt-4 h-3 w-36 rounded bg-gray-100" />
          </div>
        ))}
      </div>

      <div className="h-80 rounded-xl bg-white" />
    </div>
  );
}