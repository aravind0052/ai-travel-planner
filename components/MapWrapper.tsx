"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { TravelMapProps } from "./TravelMap";

function MapLoadingSkeleton() {
  return (
    <div
      className="flex h-full w-full min-h-[400px] animate-pulse flex-col items-center justify-center gap-3 rounded-xl border border-[#E6E0D4] bg-[#F3EFE7] text-[#6E685E]"
      aria-label="Loading map"
      role="status"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
        <MapPin className="h-5 w-5 text-[#0F4C3A]" />
      </div>
      <span className="text-sm font-medium text-[#5C574E]">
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
