"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { useDevice } from "@/features/devices/use-devices";
import { MeterStatus } from "@/components/devices/meter-status";

export default function MeterDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isPending, isError } = useDevice(id);

  return (
    <div className="space-y-6">
      <Link
        href="/devices"
        className="inline-flex items-center gap-2
          text-sm font-medium text-emerald-700"
      >
        <ArrowLeft size={16} />
        Back to Smart Meters
      </Link>

      {isPending && <p>Loading meter profile...</p>}

      {isError && <p>Unable to retrieve meter profile.</p>}

      {data && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#10372c]">
                {data.buildingName}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {data.id}
              </p>
            </div>

            <MeterStatus status={data.status} />
          </div>

          <p className="mt-6 text-sm text-slate-500">
            Individual meter analytics will be added in Stage 2.
          </p>
        </div>
      )}
    </div>
  );
}