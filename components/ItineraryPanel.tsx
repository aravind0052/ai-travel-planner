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
import type { Activity, ActivityType, TripPlan } from "@/types/travel";

interface ItineraryPanelProps {
  trip: TripPlan;
  activeDay: number;
  onChangeDay: (day: number) => void;
  selectedActivity: Activity | null;
  onSelectActivity: (activity: Activity) => void;
}

const TYPE_META: Record<
  ActivityType,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
    fallbackClass: string;
    Icon: typeof Landmark;
  }
> = {
  attraction: {
    label: "Attraction",
    badgeClass: "border-blue-400/30 bg-blue-500/15 text-blue-200",
    dotClass: "bg-blue-500 shadow-blue-500/50",
    fallbackClass: "from-blue-600/30 via-cyan-600/20 to-slate-900",
    Icon: Landmark,
  },
  restaurant: {
    label: "Restaurant",
    badgeClass: "border-orange-400/30 bg-orange-500/15 text-orange-200",
    dotClass: "bg-orange-500 shadow-orange-500/50",
    fallbackClass: "from-orange-500/30 via-amber-500/20 to-slate-900",
    Icon: Utensils,
  },
  hotel: {
    label: "Hotel",
    badgeClass: "border-purple-400/30 bg-purple-500/15 text-purple-200",
    dotClass: "bg-purple-500 shadow-purple-500/50",
    fallbackClass: "from-purple-600/30 via-indigo-600/20 to-slate-900",
    Icon: BedDouble,
  },
  activity: {
    label: "Activity",
    badgeClass: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
    dotClass: "bg-emerald-500 shadow-emerald-500/50",
    fallbackClass: "from-emerald-600/30 via-teal-600/20 to-slate-900",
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
      transition={{ duration: 0.35 }}
      className="group relative min-h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40 sm:min-h-[290px]"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={trip.heroImage}
          alt={`${trip.destination} scenic banner`}
          onError={() => setImageError(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/70 via-indigo-950/90 to-slate-950" />
      )}

      {/* Cinematic dark gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/65 to-[#070b14]/25" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#070b14]/70 via-transparent to-transparent" />

      {/* Top row: Destination badge + attribution */}
      <div className="relative flex flex-wrap items-start justify-between gap-2 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-white backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-cyan-300" />
            {trip.destination}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-slate-100 backdrop-blur-md">
            <Calendar className="h-3.5 w-3.5 text-indigo-300" />
            {trip.days} {trip.days === 1 ? "Day" : "Days"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-slate-100 backdrop-blur-md">
            <Wallet className="h-3.5 w-3.5 text-emerald-300" />
            {trip.budget}
          </span>
        </div>

        {showImage && trip.heroCredit && trip.heroCreditUrl && (
          <a
            href={trip.heroCreditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] text-slate-200/90 backdrop-blur-md transition hover:border-white/30 hover:text-white"
          >
            <Camera className="h-3 w-3 text-cyan-300" />
            <span>Photo by {trip.heroCredit}</span>
          </a>
        )}
      </div>

      {/* Bottom copy */}
      <div className="relative mt-16 space-y-2.5 px-5 pb-5 sm:mt-20 sm:px-6 sm:pb-6">
        <h2 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm sm:text-3xl">
          {trip.title}
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-slate-200/90">
          {trip.summary}
        </p>
      </div>
    </motion.div>
  );
}

function ActivityThumbnail({
  activity,
  type,
}: {
  activity: Activity;
  type: ActivityType;
}) {
  const [imageError, setImageError] = useState(false);
  const meta = TYPE_META[type];
  const Icon = meta.Icon;
  const showImage = Boolean(activity.imageUrl) && !imageError;

  return (
    <div
      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br sm:h-24 sm:w-24 ${meta.fallbackClass}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activity.imageUrl}
          alt={activity.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Icon className="h-6 w-6 text-white/60" />
        </div>
      )}
    </div>
  );
}

export default function ItineraryPanel({
  trip,
  activeDay,
  onChangeDay,
  selectedActivity,
  onSelectActivity,
}: ItineraryPanelProps) {
  const currentDayPlan =
    trip.itinerary.find((d) => d.day === activeDay) ?? trip.itinerary[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Screen-only Interactive Itinerary */}
      <div className="no-print flex flex-col gap-5">
        {/* Cinematic Full-Bleed Hero Banner */}
        <TripHeroBanner key={trip.heroImage ?? trip.title} trip={trip} />

        {/* Animated Day Selector Tabs */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-1.5 backdrop-blur-xl">
          <div className="flex gap-1 overflow-x-auto pb-0.5">
            {trip.itinerary.map((dayPlan) => {
              const isActive = currentDayPlan?.day === dayPlan.day;
              return (
                <button
                  key={dayPlan.day}
                  type="button"
                  onClick={() => onChangeDay(dayPlan.day)}
                  className={`relative shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeDayTab"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/80 via-blue-500/80 to-indigo-500/80 shadow-md shadow-cyan-500/20"
                    />
                  )}
                  <span className="relative z-10">Day {dayPlan.day}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Theme + Staggered Timeline Cards */}
        {currentDayPlan && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`day-${currentDayPlan.day}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Day {currentDayPlan.day} Plan
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    {currentDayPlan.theme}
                  </h3>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                  {currentDayPlan.activities.length} stops
                </span>
              </div>

              <div className="relative space-y-3 pl-5">
                {/* Vertical timeline rail */}
                <div className="pointer-events-none absolute bottom-4 left-[7px] top-4 w-px bg-gradient-to-b from-cyan-500/50 via-white/15 to-transparent" />

                {currentDayPlan.activities.map((activity, idx) => {
                  const meta = TYPE_META[activity.type];
                  const Icon = meta.Icon;
                  const selected = isSameActivity(activity, selectedActivity);

                  return (
                    <motion.div
                      key={`${currentDayPlan.day}-${idx}-${activity.name}`}
                      initial={{ opacity: 0, x: -10, y: 8 }}
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: idx * 0.055,
                        ease: "easeOut",
                      }}
                      className="relative"
                    >
                      {/* Timeline dot */}
                      <span
                        className={`absolute -left-[18px] top-6 h-3 w-3 rounded-full border-2 border-[#070b14] shadow-sm transition-transform ${
                          meta.dotClass
                        } ${selected ? "scale-125 ring-4 ring-cyan-400/25" : ""}`}
                      />

                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => onSelectActivity(activity)}
                        className={`group flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left backdrop-blur-xl transition sm:p-4 ${
                          selected
                            ? "border-cyan-400/60 bg-gradient-to-br from-cyan-500/15 via-slate-900/80 to-indigo-500/15 shadow-lg shadow-cyan-500/15 ring-1 ring-cyan-400/30"
                            : "border-white/10 bg-slate-900/60 hover:border-white/25 hover:bg-slate-900/80"
                        }`}
                      >
                        <ActivityThumbnail
                          key={
                            activity.imageUrl ?? `${activity.name}-fallback`
                          }
                          activity={activity}
                          type={activity.type}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                                <Clock className="h-3 w-3 text-cyan-400" />
                                {activity.time}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                              >
                                <Icon className="h-3 w-3" />
                                {meta.label}
                              </span>
                            </div>
                            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                              {activity.estimatedCost}
                            </span>
                          </div>

                          <div className="mt-2 flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold leading-snug text-white transition group-hover:text-cyan-200 sm:text-base">
                              {activity.name}
                            </h4>
                            <span className="shrink-0 text-[11px] font-medium text-slate-500 transition group-hover:text-cyan-300">
                              {selected ? "Pinned" : "Pin"}
                            </span>
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
                            {activity.description}
                          </p>
                        </div>
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Budget Breakdown Donut Chart */}
        <BudgetChart trip={trip} />
      </div>

      {/* Print-only Full Multi-Day PDF Layout */}
      <article className="print-only space-y-6 text-slate-900">
        <div className="print-avoid-break overflow-hidden rounded-2xl border border-slate-200">
          {trip.heroImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trip.heroImage}
              alt={`${trip.destination} banner`}
              className="h-48 w-full object-cover"
            />
          )}
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
              WanderAI Travel Itinerary
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {trip.title}
            </h1>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
              <span>{trip.destination}</span>
              <span>•</span>
              <span>
                {trip.days} {trip.days === 1 ? "Day" : "Days"}
              </span>
              <span>•</span>
              <span>Budget: {trip.budget}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {trip.summary}
            </p>
          </div>
        </div>

        {trip.itinerary.map((dayPlan) => (
          <section key={`print-day-${dayPlan.day}`} className="space-y-3">
            <div className="print-avoid-break border-b border-slate-300 pb-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
                Day {dayPlan.day}
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                {dayPlan.theme}
              </h2>
            </div>

            <div className="space-y-2.5">
              {dayPlan.activities.map((activity, idx) => (
                <div
                  key={`print-${dayPlan.day}-${idx}-${activity.name}`}
                  className="print-avoid-break rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900">
                      <span className="mr-2 text-cyan-700">
                        {activity.time}
                      </span>
                      {activity.name}
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-emerald-700">
                      {activity.estimatedCost}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    {TYPE_META[activity.type].label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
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
