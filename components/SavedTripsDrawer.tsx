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
            className="fixed inset-0 z-50 bg-[#1A1A1A]/35 backdrop-blur-[2px]"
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
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#E6E0D4] bg-[#FAF9F6] shadow-2xl shadow-[#1A1A1A]/15"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6E0D4] bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECF4F0] text-[#0F4C3A]">
                  <Bookmark className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#1A1A1A]">
                    Saved Journeys
                  </h2>
                  <p className="text-xs text-[#6E685E]">
                    Reopen itineraries &amp; chat histories
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={isLoading}
                  title="Refresh saved trips"
                  className="rounded-lg p-2 text-[#6E685E] transition hover:bg-[#F3EFE7] hover:text-[#1A1A1A] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close saved trips"
                  className="rounded-lg p-2 text-[#6E685E] transition hover:bg-[#F3EFE7] hover:text-[#1A1A1A]"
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
                      className="h-28 animate-pulse rounded-2xl border border-[#E6E0D4] bg-[#F3EFE7]"
                    />
                  ))}
                </div>
              )}

              {!isLoading && error && (
                <div className="rounded-2xl border border-[#C45C3E]/30 bg-[#FBEEE9] p-4 text-sm text-[#8F3A22]">
                  <p className="font-semibold">Couldn&apos;t load saved trips</p>
                  <p className="mt-1 text-xs opacity-90">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#C45C3E] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-105"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                </div>
              )}

              {!isLoading && !error && trips.length === 0 && (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D1C4] bg-white/70 px-6 text-center">
                  <Bookmark className="mb-3 h-8 w-8 text-[#B5AC9D]" />
                  <p className="font-serif text-base font-semibold text-[#1A1A1A]">
                    No saved trips yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E685E]">
                    Generate an itinerary and click &ldquo;Save Trip&rdquo; to
                    keep it here for sharing and future edits.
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
                          className={`group relative rounded-2xl border bg-white p-4 shadow-sm transition ${
                            isActive
                              ? "border-[#0F4C3A] ring-1 ring-[#0F4C3A]/15"
                              : "border-[#E6E0D4] hover:border-[#0F4C3A]/40 hover:shadow-md"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectTrip(trip)}
                            className="w-full pr-9 text-left"
                          >
                            <div className="flex items-center gap-1.5 text-xs text-[#C45C3E]">
                              <MapPin className="h-3.5 w-3.5" />
                              <span className="truncate font-semibold uppercase tracking-wider">
                                {trip.destination}
                              </span>
                            </div>

                            <h3 className="mt-1 font-serif text-base font-semibold text-[#1A1A1A] group-hover:text-[#0F4C3A]">
                              {trip.title}
                            </h3>

                            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#5C574E]">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#F3EFE7] px-2.5 py-0.5">
                                <Calendar className="h-3 w-3 text-[#0F4C3A]" />
                                {trip.days} {trip.days === 1 ? "day" : "days"}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#F3EFE7] px-2.5 py-0.5">
                                <Wallet className="h-3 w-3 text-[#0F4C3A]" />
                                {trip.budget}
                              </span>
                              {chatCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF4F0] px-2.5 py-0.5 text-[#0F4C3A]">
                                  <MessageSquare className="h-3 w-3" />
                                  {chatCount}
                                </span>
                              )}
                            </div>

                            {trip.createdAt && (
                              <p className="mt-2 text-[11px] text-[#8A8275]">
                                Saved {formatDate(trip.createdAt)}
                              </p>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteTrip(trip._id)}
                            disabled={isDeleting}
                            aria-label={`Delete ${trip.title}`}
                            className="absolute right-3 top-3 rounded-lg p-1.5 text-[#9A9387] transition hover:bg-[#FBEEE9] hover:text-[#C45C3E] disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-4 w-4 animate-spin text-[#C45C3E]" />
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
