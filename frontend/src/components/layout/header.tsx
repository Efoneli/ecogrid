"use client";

import { usePathname } from "next/navigation";
import {
  Menu,
  MapPin,
  Radio,
} from "lucide-react";

import { NAVIGATION_ITEMS } from "@/lib/constants";
import { useMqttStatus } from "@/features/telemetry/use-telemetry";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({
  onMenuClick,
}: HeaderProps) {
  const pathname = usePathname();
  const mqtt = useMqttStatus();

  const currentPage =
    NAVIGATION_ITEMS.find(
      (item) => item.href === pathname
    )?.label || "Dashboard";

  const connected =
    !mqtt.isError &&
    mqtt.data?.connected === true &&
    mqtt.data?.subscribed === true;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-white px-4 md:px-7">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 text-sm sm:flex">
          <span className="text-muted">
            Workspace
          </span>

          <span className="text-gray-300">/</span>

          <span className="font-medium">
            {currentPage}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 text-xs text-muted md:flex">
          <MapPin size={15} />
          Abuja, Nigeria
        </div>

        <div
          className={cn(
            "flex items-center gap-2 rounded-full",
            "px-3 py-1.5 text-xs font-medium",
            connected
              ? "bg-emerald-50 text-emerald-700"
              : "bg-gray-100 text-gray-600"
          )}
        >
          <Radio size={14} />

          {mqtt.isPending
            ? "Connecting..."
            : mqtt.isError
              ? "Status unavailable"
              : connected
                ? "MQTT Connected"
                : "MQTT Disconnected"}
        </div>
      </div>
    </header>
  );
}