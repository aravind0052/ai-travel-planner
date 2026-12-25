"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Calendar,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { useEffect } from "react";
import type { SavedTrip } from "@/types/travel";

interface SavedTripsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  trips: SavedTrip[];
  isLoading: boolean;
  error: string | null;
  deletingId: string | null;
  activeTripId: string | null;
  onRetry: () => void;
  onSelectTrip: (trip: SavedTrip) => void;
  onDeleteTrip: (id: string) => void;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SavedTripsDrawer({
  isOpen,
  onClose,
  trips,
  isLoading,
  error,
  deletingId,
  activeTripId,
  onRetry,
  onSelectTrip,
  onDeleteTrip,
}: SavedTripsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="saved-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            key="saved-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Saved Trips"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-[#0b1120]/95 shadow-2xl shadow-black/60 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-indigo-500/25 text-cyan-300 ring-1 ring-cyan-400/30">
                  <Bookmark className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Saved Trips
                  </h2>
                  <p className="text-xs text-slate-400">
                    Load past itineraries &amp; chat histories
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={isLoading}
                  title="Refresh saved trips"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close saved trips"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {isLoading && (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-28 animate-pulse rounded-2xl border border-white/5 bg-white/[0.04]"
                    />
                  ))}
                </div>
              )}

              {!isLoading && error && (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                  <p className="font-medium">Couldn&apos;t load saved trips</p>
                  <p className="mt-1 text-xs text-rose-200/80">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/30"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                </div>
              )}

              {!isLoading && !error && trips.length === 0 && (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 text-center">
                  <Bookmark className="mb-3 h-8 w-8 text-slate-600" />
                  <p className="text-sm font-medium text-slate-200">
                    No saved trips yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Generate an itinerary and hit &ldquo;Save Trip&rdquo; to
                    store it in MongoDB for later.
                  </p>
                </div>
              )}

              {!isLoading && !error && trips.length > 0 && (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {trips.map((trip) => {
                      const isActive = activeTripId === trip._id;
                      const isDeleting = deletingId === trip._id;
                      const chatCount = trip.chatHistory?.length ?? 0;

                      return (
                        <motion.div
                          key={trip._id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40, scale: 0.96 }}
                          transition={{ duration: 0.2 }}
                          className={`group relative rounded-2xl border p-4 transition ${
                            isActive
                              ? "border-cyan-400/50 bg-cyan-500/10"
                              : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectTrip(trip)}
                            className="w-full pr-9 text-left"
                          >
                            <div className="flex items-center gap-2 text-xs text-cyan-300">
                              <MapPin className="h-3.5 w-3.5" />
                              <span className="truncate font-medium">
                                {trip.destination}
                              </span>
                            </div>

                            <h3 className="mt-1 text-sm font-semibold text-white group-hover:text-cyan-100">
                              {trip.title}
                            </h3>

                            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5">
                                <Calendar className="h-3 w-3 text-indigo-400" />
                                {trip.days} {trip.days === 1 ? "day" : "days"}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5">
                                <Wallet className="h-3 w-3 text-emerald-400" />
                                {trip.budget}
                              </span>
                              {chatCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5">
                                  <MessageSquare className="h-3 w-3 text-cyan-400" />
                                  {chatCount}
                                </span>
                              )}
                            </div>

                            {trip.createdAt && (
                              <p className="mt-2 text-[11px] text-slate-500">
                                Saved {formatDate(trip.createdAt)}
                              </p>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteTrip(trip._id)}
                            disabled={isDeleting}
                            aria-label={`Delete ${trip.title}`}
                            className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin text-rose-300" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
