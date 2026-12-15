import type { DeviceStatus } from "@/types/devices";

const statusStyles: Record<DeviceStatus, string> = {
  online: "bg-emerald-50 text-emerald-700",
  offline: "bg-red-50 text-red-700",
  inactive: "bg-amber-50 text-amber-700",
};

const dotStyles: Record<DeviceStatus, string> = {
  online: "bg-emerald-500",
  offline: "bg-red-500",
  inactive: "bg-amber-500",
};

export function MeterStatus({
  status,
}: {
  status: DeviceStatus;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2
        rounded-full px-3 py-1 text-xs
        font-medium capitalize ${statusStyles[status]}`}
    >
      <span
        className={`h-2 w-2 rounded-full
          ${dotStyles[status]}`}
      />

      {status}
    </span>
  );
}