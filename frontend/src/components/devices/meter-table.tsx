import Link from "next/link";

import {
  House,
  Building2,
  GraduationCap,
  Sun,
  Fuel,
  ChevronRight,
  Gauge,
} from "lucide-react";

import type { SmartMeter } from "@/types/devices";
import { MeterStatus } from "./meter-status";

const buildingIcons = {
  household: House,
  school: GraduationCap,
  business: Building2,
};

function formatDate(value: string | null) {
  if (!value) return "Never reported";

  const normalized = value
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00");

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return "Unavailable";

  return date.toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MeterTable({
  devices,
}: {
  devices: SmartMeter[];
}) {
  if (!devices.length) {
    return (
      <div className="flex flex-col items-center py-16">
        <Gauge size={36} className="text-slate-300" />

        <p className="mt-4 font-medium text-slate-700">
          No meters found
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-y border-gray-100 bg-gray-50">
          <tr>
            {[
              "Meter / Building",
              "Type",
              "Status",
              "Energy configuration",
              "Last recorded power",
              "Last seen (WAT)",
              "",
            ].map((heading) => (
              <th
                key={heading}
                className="px-4 py-4 font-medium text-slate-500"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {devices.map((device) => {
            const Icon = buildingIcons[device.buildingType];

            return (
              <tr
                key={device.id}
                className="transition-colors hover:bg-emerald-50/30"
              >
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2.5">
                      <Icon
                        size={19}
                        className="text-emerald-700"
                      />
                    </div>

                    <div>
                      <p className="font-semibold text-[#10372c]">
                        {device.buildingName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {device.id}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 capitalize">
                  {device.buildingType}
                </td>

                <td className="px-4 py-4">
                  <MeterStatus status={device.status} />
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700">
                      Grid
                    </span>

                    {device.configuration.hasSolar && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                        <Sun size={13} />
                        Solar
                      </span>
                    )}

                    {device.configuration.hasGenerator && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700">
                        <Fuel size={13} />
                        Generator
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-4 py-4 font-medium">
                  {device.latestReading
                    ? `${device.latestReading.activePowerKw.toFixed(2)} kW`
                    : "—"}
                </td>

                <td className="px-4 py-4 text-slate-500">
                  {formatDate(device.lastSeenAt)}
                </td>

                <td className="px-4 py-4">
                  <Link
                    href={`/devices/${device.id}`}
                    className="inline-flex items-center gap-1
                      font-medium text-emerald-700
                      hover:text-emerald-900"
                  >
                    Details
                    <ChevronRight size={16} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}