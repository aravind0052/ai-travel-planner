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
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ChatDrawer from "@/components/ChatDrawer";
import EditorialLanding from "@/components/EditorialLanding";
import ItineraryPanel from "@/components/ItineraryPanel";
import MapWrapper from "@/components/MapWrapper";
import SavedTripsDrawer from "@/components/SavedTripsDrawer";
import SharePopover from "@/components/SharePopover";
import TripGeneratorForm, {
  type TripFormValues,
} from "@/components/TripGeneratorForm";
import type {
  Activity,
  ChatMessage,
  CurrencyCode,
  SavedTrip,
  TripPlan,
} from "@/types/travel";

interface PhotoLookupResult {
  url: string | null;
  thumb?: string;
  photographer?: string;
  photographerUrl?: string;
}

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

const DEFAULT_FORM_VALUES: TripFormValues = {
  destination: "",
  days: 3,
  budget: "Moderate",
  interests: ["Food", "Culture"],
};

function isSameActivity(a: Activity, b: Activity): boolean {
  return (
    a.name === b.name &&
    a.time === b.time &&
    a.lat === b.lat &&
    a.lng === b.lng
  );
}

async function fetchHeroPhoto(
  baseTrip: TripPlan,
  interests: string[],
): Promise<TripPlan> {
  const heroQuery = `${baseTrip.destination} ${interests[0] || "travel"}`;
  try {
    const response = await fetch(
      `/api/photos?query=${encodeURIComponent(heroQuery)}`,
    );
    if (!response.ok) return baseTrip;
    const data = (await response.json()) as PhotoLookupResult;
    if (!data?.url) return baseTrip;
    return {
      ...baseTrip,
      heroImage: data.url,
      heroCredit: data.photographer,
      heroCreditUrl: data.photographerUrl,
    };
  } catch {
    return baseTrip;
  }
}

export default function HomePage() {
  const [trip, setTrip] = useState<TripPlan | null>(null);
  const [savedTripId, setSavedTripId] = useState<string | null>(null);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    null,
  );
  const [formValues, setFormValues] =
    useState<TripFormValues>(DEFAULT_FORM_VALUES);
  const [formVersion, setFormVersion] = useState(0);
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  const [isScrolled, setIsScrolled] = useState(false);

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

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  const handlePickPreset = (values: TripFormValues) => {
    setFormValues(values);
    setFormVersion((prev) => prev + 1);
    setGenerateError(null);
    showToast("success", `Pre-filled ${values.destination} — click Generate Trip!`);
  };

  const handleGenerateTrip = async (values: TripFormValues) => {
    setIsGenerating(true);
    setGenerateError(null);
    setFormValues(values);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: values.destination,
          days: values.days,
          budget: values.budget,
          interests: values.interests.join(", "),
          currency,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.trip) {
        throw new Error(data?.error || "Failed to generate itinerary.");
      }

      // Single hero banner photo lookup (no per-activity calls)
      const enrichedTrip = await fetchHeroPhoto(
        data.trip as TripPlan,
        values.interests,
      );

      setTrip(enrichedTrip);
      setSavedTripId(null);
      setChatHistory([]);
      setChatError(null);
      setSelectedActivity(null);
      setActiveDay(enrichedTrip.itinerary[0]?.day ?? 1);
      setShowCompactForm(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast("success", `Your ${enrichedTrip.destination} itinerary is ready.`);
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
      showToast("success", "Trip saved to your library.");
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
    // Sync currency display to match the loaded trip's stored prices
    const costSample = saved.itinerary
      .flatMap((d) => d.activities.map((a) => a.estimatedCost))
      .join(" ");
    if (/₹|INR/i.test(costSample)) {
      setCurrency("INR");
    } else if (/\$|USD/i.test(costSample)) {
      setCurrency("USD");
    }
    setChatError(null);
    setSelectedActivity(null);
    setActiveDay(saved.itinerary[0]?.day ?? 1);
    setShowCompactForm(false);
    setGenerateError(null);
    setIsSavedOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      showToast("success", "Trip removed.");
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
          currency,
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

  const isTransparentNav = !trip && !isScrolled;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A]">
      {/* Transparent-to-Solid Editorial Sticky Navigation Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
          isTransparentNav
            ? "border-b border-transparent bg-transparent"
            : "border-b border-[#E6E0D4] bg-[#FAF9F6]/95 shadow-sm shadow-[#1A1A1A]/5 backdrop-blur-xl"
        }`}
      >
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
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                isTransparentNav
                  ? "bg-white/20 text-white backdrop-blur-md ring-1 ring-white/30"
                  : "bg-[#0F4C3A] text-white"
              }`}
            >
              <Compass className="h-4.5 w-4.5" />
            </div>
            <span
              className={`font-serif text-xl font-bold tracking-tight transition ${
                isTransparentNav ? "text-white" : "text-[#1A1A1A]"
              }`}
            >
              Wander
              <span
                className={
                  isTransparentNav ? "text-[#F4C4B3]" : "text-[#C45C3E]"
                }
              >
                AI
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {trip && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowCompactForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E0D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A1A1A] transition hover:border-[#0F4C3A] hover:text-[#0F4C3A] sm:text-sm"
              >
                <Plus
                  className={`h-3.5 w-3.5 transition-transform ${
                    showCompactForm ? "rotate-45" : ""
                  }`}
                />
                <span className="hidden sm:inline">New Trip</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenSavedTrips}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                isTransparentNav
                  ? "border-white/30 bg-black/25 text-white backdrop-blur-md hover:bg-black/40"
                  : "border-[#E6E0D4] bg-white text-[#1A1A1A] hover:border-[#0F4C3A] hover:text-[#0F4C3A]"
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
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
                  whileHover={{ scale: savedTripId || isSaving ? 1 : 1.02 }}
                  whileTap={{ scale: savedTripId || isSaving ? 1 : 0.97 }}
                  onClick={handleSaveTrip}
                  disabled={isSaving || Boolean(savedTripId)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    savedTripId
                      ? "border border-[#0F4C3A]/30 bg-[#ECF4F0] text-[#0F4C3A]"
                      : "bg-[#0F4C3A] text-white shadow-sm hover:bg-[#14614A] disabled:opacity-70"
                  }`}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : savedTripId ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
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
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => window.print()}
                  title="Download itinerary as PDF"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E0D4] bg-white px-3.5 py-2 text-xs font-semibold text-[#1A1A1A] transition hover:border-[#0F4C3A] hover:text-[#0F4C3A] sm:text-sm"
                >
                  <FileDown className="h-3.5 w-3.5 text-[#0F4C3A]" />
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
      <main className="print:p-0">
        <AnimatePresence mode="wait">
          {!trip ? (
            <motion.div
              key="editorial-landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <EditorialLanding
                isGenerating={isGenerating}
                generateError={generateError}
                formValues={formValues}
                formVersion={formVersion}
                currency={currency}
                onCurrencyChange={setCurrency}
                onGenerate={handleGenerateTrip}
                onPickPreset={handlePickPreset}
              />
            </motion.div>
          ) : (
            <motion.section
              key="workspace-view"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="mx-auto max-w-[1440px] space-y-5 px-4 pb-24 pt-22 sm:px-6 print:max-w-none print:p-0"
            >
              {/* Collapsible Compact Generator Bar */}
              <AnimatePresence initial={false}>
                {showCompactForm && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.99 }}
                    transition={{ duration: 0.22 }}
                    className="no-print"
                  >
                    <TripGeneratorForm
                      key={`compact-${formVersion}`}
                      variant="compact"
                      isGenerating={isGenerating}
                      onGenerate={handleGenerateTrip}
                      initialValues={formValues}
                      currency={currency}
                      onCurrencyChange={setCurrency}
                    />
                    {generateError && (
                      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#C45C3E]/30 bg-[#FBEEE9] px-4 py-2.5 text-sm font-medium text-[#8F3A22]">
                        <AlertCircle className="h-4 w-4 shrink-0 text-[#C45C3E]" />
                        <span>{generateError}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Split-Screen Editorial Workspace */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:block">
                <div className="lg:col-span-5 print:w-full">
                  <ItineraryPanel
                    trip={trip}
                    activeDay={activeDay}
                    onChangeDay={setActiveDay}
                    selectedActivity={selectedActivity}
                    onSelectActivity={handleSelectActivity}
                    currency={currency}
                  />
                </div>

                <div className="no-print lg:col-span-7 lg:sticky lg:top-22">
                  <div className="relative isolate h-[460px] w-full overflow-hidden rounded-3xl border border-[#E6E0D4] bg-white p-1.5 shadow-lg shadow-[#1A1A1A]/8 lg:h-[calc(100vh-7rem)]">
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

      {/* Editorial Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium shadow-xl ${
              toast.type === "success"
                ? "border-[#0F4C3A]/20 bg-[#0F4C3A] text-white"
                : "border-[#C45C3E]/30 bg-[#C45C3E] text-white"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-white/90" />
            ) : (
              <AlertCircle className="h-4 w-4 text-white/90" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 rounded-full p-0.5 text-white/75 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
