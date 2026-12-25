"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  FileDown,
  Loader2,
  Map as MapIcon,
  MessageSquareText,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ChatDrawer from "@/components/ChatDrawer";
import ItineraryPanel from "@/components/ItineraryPanel";
import MapWrapper from "@/components/MapWrapper";
import SavedTripsDrawer from "@/components/SavedTripsDrawer";
import SharePopover from "@/components/SharePopover";
import TripGeneratorForm, {
  type TripFormValues,
} from "@/components/TripGeneratorForm";
import type {
  Activity,
  ActivityType,
  ChatMessage,
  SavedTrip,
  TripPlan,
} from "@/types/travel";

interface PhotoLookupResult {
  url: string | null;
  thumb?: string;
  photographer?: string;
  photographerUrl?: string;
}

const CATEGORY_PHOTO_TERMS: Record<ActivityType, string> = {
  attraction: "landmark sightseeing",
  restaurant: "local food restaurant",
  hotel: "boutique hotel resort",
  activity: "travel experience tour",
};

async function fetchUnsplashPhoto(query: string): Promise<PhotoLookupResult> {
  try {
    const response = await fetch(
      `/api/photos?query=${encodeURIComponent(query)}`,
    );
    if (!response.ok) return { url: null };
    const data = (await response.json()) as PhotoLookupResult;
    return data?.url ? data : { url: null };
  } catch {
    return { url: null };
  }
}

async function enrichTripWithPhotos(
  baseTrip: TripPlan,
  interests: string[],
): Promise<TripPlan> {
  const uniqueTypes = Array.from(
    new Set(
      baseTrip.itinerary.flatMap((day) => day.activities.map((a) => a.type)),
    ),
  );

  const heroQuery = `${baseTrip.destination} ${interests[0] || "travel"}`;

  const [heroPhoto, ...categoryEntries] = await Promise.all([
    fetchUnsplashPhoto(heroQuery),
    ...uniqueTypes.map(async (type) => {
      const photo = await fetchUnsplashPhoto(
        `${baseTrip.destination} ${CATEGORY_PHOTO_TERMS[type]}`,
      );
      return [type, photo.thumb ?? photo.url ?? undefined] as const;
    }),
  ]);

  const categoryPhotoMap = new Map<ActivityType, string>();
  for (const [type, imageUrl] of categoryEntries) {
    if (imageUrl) {
      categoryPhotoMap.set(type, imageUrl);
    }
  }

  return {
    ...baseTrip,
    ...(heroPhoto.url
      ? {
          heroImage: heroPhoto.url,
          heroCredit: heroPhoto.photographer,
          heroCreditUrl: heroPhoto.photographerUrl,
        }
      : {}),
    itinerary: baseTrip.itinerary.map((day) => ({
      ...day,
      activities: day.activities.map((activity) => {
        const imageUrl = categoryPhotoMap.get(activity.type);
        return imageUrl ? { ...activity, imageUrl } : activity;
      }),
    })),
  };
}

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

function isSameActivity(a: Activity, b: Activity): boolean {
  return (
    a.name === b.name &&
    a.time === b.time &&
    a.lat === b.lat &&
    a.lng === b.lng
  );
}

export default function HomePage() {
  const [trip, setTrip] = useState<TripPlan | null>(null);
  const [savedTripId, setSavedTripId] = useState<string | null>(null);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    null,
  );
  const [lastFormValues, setLastFormValues] = useState<TripFormValues | null>(
    null,
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [showCompactForm, setShowCompactForm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (type: "success" | "error", message: string) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), type, message });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 3600);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const fetchSavedTrips = useCallback(async () => {
    setIsLoadingSaved(true);
    setSavedError(null);
    try {
      const response = await fetch("/api/trips");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Failed to load saved trips.");
      }
      setSavedTrips(Array.isArray(data) ? data : []);
    } catch (error) {
      setSavedError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the database.",
      );
    } finally {
      setIsLoadingSaved(false);
    }
  }, []);

  const handleOpenSavedTrips = () => {
    setIsSavedOpen(true);
    void fetchSavedTrips();
  };

  const handleGenerateTrip = async (values: TripFormValues) => {
    setIsGenerating(true);
    setGenerateError(null);
    setLastFormValues(values);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: values.destination,
          days: values.days,
          budget: values.budget,
          interests: values.interests.join(", "),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.trip) {
        throw new Error(data?.error || "Failed to generate itinerary.");
      }

      const baseTrip = data.trip as TripPlan;
      const enrichedTrip = await enrichTripWithPhotos(
        baseTrip,
        values.interests,
      );
      setTrip(enrichedTrip);
      setSavedTripId(null);
      setChatHistory([]);
      setChatError(null);
      setSelectedActivity(null);
      setActiveDay(enrichedTrip.itinerary[0]?.day ?? 1);
      setShowCompactForm(false);
      showToast("success", `Your ${enrichedTrip.destination} trip is ready!`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while generating your trip.";
      setGenerateError(message);
      showToast("error", message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveTrip = async () => {
    if (!trip || isSaving || savedTripId) return;
    setIsSaving(true);
    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trip.title,
          destination: trip.destination,
          days: trip.days,
          budget: trip.budget,
          summary: trip.summary,
          itinerary: trip.itinerary,
          chatHistory,
          ...(trip.heroImage ? { heroImage: trip.heroImage } : {}),
          ...(trip.heroCredit ? { heroCredit: trip.heroCredit } : {}),
          ...(trip.heroCreditUrl ? { heroCreditUrl: trip.heroCreditUrl } : {}),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?._id) {
        throw new Error(data?.error || "Failed to save trip.");
      }

      const created = data as SavedTrip;
      setSavedTripId(created._id);
      setSavedTrips((prev) => [
        created,
        ...prev.filter((item) => item._id !== created._id),
      ]);
      showToast("success", "Trip saved to MongoDB!");
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Could not save trip.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectSavedTrip = (saved: SavedTrip) => {
    const tripData: TripPlan = {
      title: saved.title,
      destination: saved.destination,
      days: saved.days,
      budget: saved.budget,
      summary: saved.summary,
      itinerary: saved.itinerary,
      ...(saved.heroImage ? { heroImage: saved.heroImage } : {}),
      ...(saved.heroCredit ? { heroCredit: saved.heroCredit } : {}),
      ...(saved.heroCreditUrl ? { heroCreditUrl: saved.heroCreditUrl } : {}),
    };
    setTrip(tripData);
    setSavedTripId(saved._id);
    setChatHistory(saved.chatHistory ?? []);
    setChatError(null);
    setSelectedActivity(null);
    setActiveDay(saved.itinerary[0]?.day ?? 1);
    setShowCompactForm(false);
    setGenerateError(null);
    setIsSavedOpen(false);
    showToast("success", `Loaded "${saved.title}"`);
  };

  const handleDeleteSavedTrip = async (id: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/trips/${id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Failed to delete trip.");
      }

      setSavedTrips((prev) => prev.filter((item) => item._id !== id));
      if (savedTripId === id) {
        setSavedTripId(null);
      }
      showToast("success", "Trip deleted.");
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Could not delete trip.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectActivity = (activity: Activity) => {
    setSelectedActivity(activity);
    if (!trip) return;
    const containingDay = trip.itinerary.find((dayPlan) =>
      dayPlan.activities.some((item) => isSameActivity(item, activity)),
    );
    if (containingDay && containingDay.day !== activeDay) {
      setActiveDay(containingDay.day);
    }
  };

  const handleSendChatMessage = async (message: string) => {
    const previousHistory = chatHistory;
    const userMessage: ChatMessage = { role: "user", content: message };
    const optimisticHistory = [...previousHistory, userMessage];

    setChatHistory(optimisticHistory);
    setChatError(null);
    setIsSendingChat(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: previousHistory,
          trip,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.reply) {
        throw new Error(data?.error || "Failed to get a reply.");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply,
      };
      const updatedHistory = [...optimisticHistory, assistantMessage];
      setChatHistory(updatedHistory);

      if (savedTripId) {
        const patchResponse = await fetch(`/api/trips/${savedTripId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatHistory: updatedHistory }),
        });

        if (patchResponse.ok) {
          setSavedTrips((prev) =>
            prev.map((item) =>
              item._id === savedTripId
                ? { ...item, chatHistory: updatedHistory }
                : item,
            ),
          );
        } else {
          showToast(
            "error",
            "Reply received, but failed to sync chat history.",
          );
        }
      }
    } catch (error) {
      setChatError(
        error instanceof Error
          ? error.message
          : "Something went wrong sending your message.",
      );
      setChatHistory(previousHistory);
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#070b14] text-slate-100">
      {/* Ambient background gradients */}
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/12 blur-[120px]" />
        <div className="absolute -right-24 top-1/3 h-[480px] w-[480px] rounded-full bg-indigo-500/12 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 h-[460px] w-[460px] rounded-full bg-blue-600/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (trip) {
                setTrip(null);
                setSavedTripId(null);
                setSelectedActivity(null);
                setChatHistory([]);
                setShowCompactForm(false);
                setGenerateError(null);
              }
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-cyan-500/25">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Wander
                <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {trip && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCompactForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] sm:text-sm"
              >
                <Plus
                  className={`h-4 w-4 transition-transform ${
                    showCompactForm ? "rotate-45" : ""
                  }`}
                />
                <span className="hidden sm:inline">New Trip</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenSavedTrips}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] sm:text-sm"
            >
              <Bookmark className="h-4 w-4 text-cyan-300" />
              <span>Saved Trips</span>
            </motion.button>

            <AnimatePresence>
              {trip && (
                <motion.button
                  key="save-trip-btn"
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: savedTripId || isSaving ? 1 : 1.03 }}
                  whileTap={{ scale: savedTripId || isSaving ? 1 : 0.97 }}
                  onClick={handleSaveTrip}
                  disabled={isSaving || Boolean(savedTripId)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    savedTripId
                      ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                      : "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-md shadow-cyan-500/20 hover:brightness-110 disabled:opacity-70"
                  }`}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : savedTripId ? (
                    <>
                      <BookmarkCheck className="h-4 w-4" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Save Trip</span>
                    </>
                  )}
                </motion.button>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {trip && (
                <motion.button
                  key="download-pdf-btn"
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => window.print()}
                  title="Download itinerary as PDF"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/[0.1] sm:text-sm"
                >
                  <FileDown className="h-4 w-4 text-emerald-300" />
                  <span className="hidden md:inline">Download PDF</span>
                </motion.button>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {trip && (
                <motion.div
                  key="share-trip-btn"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <SharePopover
                    tripId={savedTripId}
                    destination={trip.destination}
                    onCopied={() => showToast("success", "Share link copied!")}
                    onCopyError={() =>
                      showToast("error", "Could not copy link to clipboard.")
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 print:max-w-none print:p-0">
        <AnimatePresence mode="wait">
          {!trip ? (
            <motion.section
              key="hero-view"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="mx-auto flex max-w-3xl flex-col items-center py-8 sm:py-14"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Powered by Gemini AI &amp; OpenStreetMap
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-center text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl"
              >
                Plan your next journey in{" "}
                <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  seconds
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="mt-4 max-w-xl text-center text-base leading-relaxed text-slate-400 sm:text-lg"
              >
                Generate tailored day-by-day itineraries with pinned live map
                routes, budget estimates, and an AI travel assistant that knows
                your plan.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22 }}
                className="mt-8 w-full"
              >
                <TripGeneratorForm
                  variant="hero"
                  isGenerating={isGenerating}
                  onGenerate={handleGenerateTrip}
                  initialValues={lastFormValues ?? undefined}
                />

                {generateError && (
                  <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                    <span>{generateError}</span>
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.32 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <MapIcon className="h-3.5 w-3.5 text-cyan-400" />
                  Interactive Leaflet routes
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <MessageSquareText className="h-3.5 w-3.5 text-indigo-400" />
                  Context-aware AI chat
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <Bookmark className="h-3.5 w-3.5 text-emerald-400" />
                  Save trips &amp; chat history
                </span>
              </motion.div>
            </motion.section>
          ) : (
            <motion.section
              key="workspace-view"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-5"
            >
              {/* Collapsible Compact Generator Bar */}
              <AnimatePresence initial={false}>
                {showCompactForm && (
                  <motion.div
                    initial={{ opacity: 0, y: -12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.22 }}
                    className="no-print"
                  >
                    <TripGeneratorForm
                      variant="compact"
                      isGenerating={isGenerating}
                      onGenerate={handleGenerateTrip}
                      initialValues={lastFormValues ?? undefined}
                    />
                    {generateError && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
                        <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                        <span>{generateError}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Split-Screen Workspace */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
                {/* Left Panel: Interactive Itinerary Timeline */}
                <div className="lg:col-span-5 print:w-full">
                  <ItineraryPanel
                    trip={trip}
                    activeDay={activeDay}
                    onChangeDay={setActiveDay}
                    selectedActivity={selectedActivity}
                    onSelectActivity={handleSelectActivity}
                  />
                </div>

                {/* Right Panel: Sticky Live Map */}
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
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Saved Trips Slide-Over Drawer */}
      <SavedTripsDrawer
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        trips={savedTrips}
        isLoading={isLoadingSaved}
        error={savedError}
        deletingId={deletingId}
        activeTripId={savedTripId}
        onRetry={() => void fetchSavedTrips()}
        onSelectTrip={handleSelectSavedTrip}
        onDeleteTrip={(id) => void handleDeleteSavedTrip(id)}
      />

      {/* Floating Context-Aware AI Chatbot */}
      <ChatDrawer
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        trip={trip}
        messages={chatHistory}
        isSending={isSendingChat}
        isPersisted={Boolean(savedTripId)}
        error={chatError}
        onSendMessage={handleSendChatMessage}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium shadow-2xl backdrop-blur-xl ${
              toast.type === "success"
                ? "border-emerald-400/40 bg-emerald-950/85 text-emerald-100"
                : "border-rose-400/40 bg-rose-950/85 text-rose-100"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-300" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-full p-0.5 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
