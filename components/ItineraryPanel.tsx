"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  Calendar,
  Camera,
  Clock,
  Compass,
  Landmark,
  MapPin,
  Utensils,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import BudgetChart from "@/components/BudgetChart";
import type {
  Activity,
  ActivityType,
  CurrencyCode,
  TripPlan,
} from "@/types/travel";

interface ItineraryPanelProps {
  trip: TripPlan;
  activeDay: number;
  onChangeDay: (day: number) => void;
  selectedActivity: Activity | null;
  onSelectActivity: (activity: Activity) => void;
  currency?: CurrencyCode;
}

const TYPE_META: Record<
  ActivityType,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
    Icon: typeof Landmark;
  }
> = {
  attraction: {
    label: "Attraction",
    badgeClass: "border-[#2B5B84]/25 bg-[#EFF5FA] text-[#2B5B84]",
    dotClass: "bg-[#2B5B84]",
    Icon: Landmark,
  },
  restaurant: {
    label: "Restaurant",
    badgeClass: "border-[#C45C3E]/25 bg-[#FBEEE9] text-[#B34A2D]",
    dotClass: "bg-[#C45C3E]",
    Icon: Utensils,
  },
  hotel: {
    label: "Hotel",
    badgeClass: "border-[#6D4C7D]/25 bg-[#F4EFF7] text-[#6D4C7D]",
    dotClass: "bg-[#6D4C7D]",
    Icon: BedDouble,
  },
  activity: {
    label: "Activity",
    badgeClass: "border-[#0F4C3A]/25 bg-[#ECF4F0] text-[#0F4C3A]",
    dotClass: "bg-[#0F4C3A]",
    Icon: Compass,
  },
};

function isSameActivity(
  a: Activity | null | undefined,
  b: Activity | null | undefined,
): boolean {
  if (!a || !b) return false;
  return (
    a.name === b.name &&
    a.time === b.time &&
    a.lat === b.lat &&
    a.lng === b.lng
  );
}

function TripHeroBanner({ trip }: { trip: TripPlan }) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(trip.heroImage) && !imageError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="group relative min-h-[265px] overflow-hidden rounded-3xl border border-[#E6E0D4] bg-[#0F2F25] shadow-lg shadow-[#1A1A1A]/10 sm:min-h-[300px]"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={trip.heroImage}
          alt={`${trip.destination} scenic view`}
          onError={() => setImageError(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F4C3A] via-[#1B3A32] to-[#1A1A1A]" />
      )}

      {/* Editorial dark scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />

      {/* Top row: badges + attribution */}
      <div className="relative flex flex-wrap items-start justify-between gap-2 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-white backdrop-blur-md">
            <MapPin className="h-3 w-3 text-[#F4C4B3]" />
            {trip.destination}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-white/95 backdrop-blur-md">
            <Calendar className="h-3 w-3" />
            {trip.days} {trip.days === 1 ? "Day" : "Days"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-white/95 backdrop-blur-md">
            <Wallet className="h-3 w-3" />
            {trip.budget}
          </span>
        </div>

        {showImage && trip.heroCredit && trip.heroCreditUrl && (
          <a
            href={trip.heroCreditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur-md transition hover:bg-black/60"
          >
            <Camera className="h-3 w-3" />
            <span>{trip.heroCredit}</span>
          </a>
        )}
      </div>

      {/* Bottom editorial headline */}
      <div className="relative mt-16 space-y-2 px-5 pb-6 sm:mt-20 sm:px-6 sm:pb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6E0D4]">
          Curated Itinerary
        </p>
        <h2 className="font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">
          {trip.title}
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-white/85">
          {trip.summary}
        </p>
      </div>
    </motion.div>
  );
}

export default function ItineraryPanel({
  trip,
  activeDay,
  onChangeDay,
  selectedActivity,
  onSelectActivity,
  currency,
}: ItineraryPanelProps) {
  const currentDayPlan =
    trip.itinerary.find((d) => d.day === activeDay) ?? trip.itinerary[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Screen-only Editorial Itinerary */}
      <div className="no-print flex flex-col gap-5">
        <TripHeroBanner key={trip.heroImage ?? trip.title} trip={trip} />

        {/* Day Selector Tabs with shared layoutId underline/pill */}
        <div className="border-b border-[#E6E0D4]">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {trip.itinerary.map((dayPlan) => {
              const isActive = currentDayPlan?.day === dayPlan.day;
              return (
                <button
                  key={dayPlan.day}
                  type="button"
                  onClick={() => onChangeDay(dayPlan.day)}
                  className={`relative shrink-0 px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "text-[#0F4C3A]"
                      : "text-[#6E685E] hover:text-[#1A1A1A]"
                  }`}
                >
                  <span>Day {dayPlan.day}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeDayTab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#0F4C3A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Theme + Crisp Typographic Timeline Cards */}
        {currentDayPlan && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`day-${currentDayPlan.day}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="flex items-end justify-between gap-3 px-0.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C45C3E]">
                    Day {currentDayPlan.day}
                  </p>
                  <h3 className="font-serif text-xl font-bold text-[#1A1A1A] sm:text-2xl">
                    {currentDayPlan.theme}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full border border-[#E6E0D4] bg-white px-3 py-1 text-xs font-medium text-[#5C574E]">
                  {currentDayPlan.activities.length} stops
                </span>
              </div>

              <div className="relative space-y-3 pl-6">
                {/* Timeline rail */}
                <div className="pointer-events-none absolute bottom-5 left-[8px] top-5 w-px bg-[#DFD7C8]" />

                {currentDayPlan.activities.map((activity, idx) => {
                  const meta = TYPE_META[activity.type];
                  const Icon = meta.Icon;
                  const selected = isSameActivity(activity, selectedActivity);

                  return (
                    <motion.div
                      key={`${currentDayPlan.day}-${idx}-${activity.name}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.26,
                        delay: idx * 0.05,
                        ease: "easeOut",
                      }}
                      className="relative"
                    >
                      {/* Timeline node */}
                      <span
                        className={`absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-[#FAF9F6] transition-transform ${
                          meta.dotClass
                        } ${selected ? "scale-125 ring-4 ring-[#0F4C3A]/15" : ""}`}
                      />

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.992 }}
                        onClick={() => onSelectActivity(activity)}
                        className={`group w-full rounded-2xl border p-4 text-left transition sm:p-5 ${
                          selected
                            ? "border-[#0F4C3A] bg-[#F7FBF9] shadow-md shadow-[#0F4C3A]/10"
                            : "border-[#E6E0D4] bg-white shadow-sm hover:border-[#0F4C3A]/40 hover:shadow-md hover:shadow-[#1A1A1A]/5"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C574E]">
                              <Clock className="h-3.5 w-3.5 text-[#0F4C3A]" />
                              {activity.time}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              <Icon className="h-3 w-3" />
                              {meta.label}
                            </span>
                          </div>
                          <span className="rounded-full bg-[#F3EFE7] px-2.5 py-0.5 text-xs font-semibold text-[#1A1A1A]">
                            {activity.estimatedCost}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-start justify-between gap-3">
                          <h4 className="font-serif text-lg font-semibold leading-snug text-[#1A1A1A] transition group-hover:text-[#0F4C3A]">
                            {activity.name}
                          </h4>
                          <span
                            className={`shrink-0 pt-1 text-[11px] font-semibold uppercase tracking-wider transition ${
                              selected
                                ? "text-[#0F4C3A]"
                                : "text-[#9A9387] group-hover:text-[#0F4C3A]"
                            }`}
                          >
                            {selected ? "Pinned" : "Pin"}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm leading-relaxed text-[#5C574E]">
                          {activity.description}
                        </p>
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        <BudgetChart trip={trip} currency={currency} />
      </div>

      {/* Print-only Full Multi-Day PDF Layout */}
      <article className="print-only space-y-6 text-[#1A1A1A]">
        <div className="print-avoid-break overflow-hidden rounded-2xl border border-[#E6E0D4]">
          {trip.heroImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trip.heroImage}
              alt={`${trip.destination} banner`}
              className="h-48 w-full object-cover"
            />
          )}
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F4C3A]">
              WanderAI Curated Itinerary
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#1A1A1A]">
              {trip.title}
            </h1>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-[#5C574E]">
              <span>{trip.destination}</span>
              <span>•</span>
              <span>
                {trip.days} {trip.days === 1 ? "Day" : "Days"}
              </span>
              <span>•</span>
              <span>Budget: {trip.budget}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#3D3A34]">
              {trip.summary}
            </p>
          </div>
        </div>

        {trip.itinerary.map((dayPlan) => (
          <section key={`print-day-${dayPlan.day}`} className="space-y-3">
            <div className="print-avoid-break border-b border-[#D8D1C4] pb-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C45C3E]">
                Day {dayPlan.day}
              </p>
              <h2 className="font-serif text-lg font-bold text-[#1A1A1A]">
                {dayPlan.theme}
              </h2>
            </div>

            <div className="space-y-2.5">
              {dayPlan.activities.map((activity, idx) => (
                <div
                  key={`print-${dayPlan.day}-${idx}-${activity.name}`}
                  className="print-avoid-break rounded-xl border border-[#E6E0D4] bg-[#FAF9F6] p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-[#1A1A1A]">
                      <span className="mr-2 text-[#0F4C3A]">
                        {activity.time}
                      </span>
                      {activity.name}
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#0F4C3A]">
                      {activity.estimatedCost}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E685E]">
                    {TYPE_META[activity.type].label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#3D3A34]">
                    {activity.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}
