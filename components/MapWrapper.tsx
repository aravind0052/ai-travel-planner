"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { TravelMapProps } from "./TravelMap";

function MapLoadingSkeleton() {
  return (
    <div
      className="flex h-full w-full min-h-[400px] animate-pulse flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-400"
      aria-label="Loading map"
      role="status"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200">
        <MapPin className="h-6 w-6 text-slate-400" />
      </div>
      <span className="text-sm font-medium text-slate-500">
        Loading interactive map...
      </span>
    </div>
  );
}

const DynamicTravelMap = dynamic<TravelMapProps>(() => import("./TravelMap"), {
  ssr: false,
  loading: () => <MapLoadingSkeleton />,
});

export default function MapWrapper(props: TravelMapProps) {
  return <DynamicTravelMap {...props} />;
}
