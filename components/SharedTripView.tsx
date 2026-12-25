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
    <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A]">
      {/* Minimal editorial read-only header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E0D4] bg-[#FAF9F6]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F4C3A] text-white">
              <Compass className="h-4.5 w-4.5" />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight text-[#1A1A1A]">
              Wander<span className="text-[#C45C3E]">AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#E6E0D4] bg-white px-3 py-1 text-xs font-semibold text-[#5C574E] sm:inline-flex">
              <Share2 className="h-3 w-3 text-[#0F4C3A]" />
              Shared Itinerary
            </span>
            <Link
              href="/"
              className="rounded-full bg-[#0F4C3A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#14614A] sm:text-sm"
            >
              Plan Your Own Trip
            </Link>
          </div>
        </div>
      </header>

      {/* Split-screen read-only workspace */}
      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 print:max-w-none print:p-0">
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
            <div className="relative isolate h-[460px] w-full overflow-hidden rounded-3xl border border-[#E6E0D4] bg-white p-1.5 shadow-lg shadow-[#1A1A1A]/8 lg:h-[calc(100vh-6.5rem)]">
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
