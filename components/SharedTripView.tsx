"use client";

import { Compass, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import ItineraryPanel from "@/components/ItineraryPanel";
import MapWrapper from "@/components/MapWrapper";
import type { Activity, TripPlan } from "@/types/travel";

interface SharedTripViewProps {
  trip: TripPlan;
}

function isSameActivity(a: Activity, b: Activity): boolean {
  return (
    a.name === b.name &&
    a.time === b.time &&
    a.lat === b.lat &&
    a.lng === b.lng
  );
}

export default function SharedTripView({ trip }: SharedTripViewProps) {
  const [activeDay, setActiveDay] = useState<number>(
    trip.itinerary[0]?.day ?? 1,
  );
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    null,
  );

  const handleSelectActivity = (activity: Activity) => {
    setSelectedActivity(activity);
    const containingDay = trip.itinerary.find((dayPlan) =>
      dayPlan.activities.some((item) => isSameActivity(item, activity)),
    );
    if (containingDay && containingDay.day !== activeDay) {
      setActiveDay(containingDay.day);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#070b14] text-slate-100">
      {/* Ambient background gradients */}
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/12 blur-[120px]" />
        <div className="absolute -right-24 top-1/3 h-[480px] w-[480px] rounded-full bg-indigo-500/12 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 h-[460px] w-[460px] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      {/* Minimal read-only header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-cyan-500/25">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Wander
              <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                AI
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200 sm:inline-flex">
              <Share2 className="h-3 w-3" />
              Shared Itinerary
            </span>
            <Link
              href="/"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:brightness-110 sm:text-sm"
            >
              Plan Your Own Trip
            </Link>
          </div>
        </div>
      </header>

      {/* Split-screen read-only workspace */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 print:max-w-none print:p-0">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
          <div className="lg:col-span-5 print:w-full">
            <ItineraryPanel
              trip={trip}
              activeDay={activeDay}
              onChangeDay={setActiveDay}
              selectedActivity={selectedActivity}
              onSelectActivity={handleSelectActivity}
            />
          </div>

          <div className="no-print lg:col-span-7 lg:sticky lg:top-20">
            <div className="relative isolate h-[460px] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl lg:h-[calc(100vh-6.5rem)]">
              <MapWrapper
                trip={trip}
                selectedActivity={selectedActivity}
                onSelectActivity={handleSelectActivity}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
