import {
  Gauge,
  House,
  GraduationCap,
  Building2,
} from "lucide-react";

import type { SmartMeter } from "@/types/devices";

export function MeterSummary({
  devices,
}: {
  devices: SmartMeter[];
}) {
  const cards = [
    {
      label: "Total Smart Meters",
      value: devices.length,
      description: "Registered virtual meters",
      icon: Gauge,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Households",
      value: devices.filter(
        (d) => d.buildingType === "household"
      ).length,
      description: "Residential buildings",
      icon: House,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Schools",
      value: devices.filter(
        (d) => d.buildingType === "school"
      ).length,
      description: "Educational institutions",
      icon: GraduationCap,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Businesses",
      value: devices.filter(
        (d) => d.buildingType === "business"
      ).length,
      description: "Commercial buildings",
      icon: Building2,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200
              bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {card.label}
              </p>

              <div className={`rounded-lg p-3 ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-[#10372c]">
              {card.value}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}