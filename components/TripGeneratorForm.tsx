"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Loader2,
  MapPin,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import DestinationAutocomplete from "./DestinationAutocomplete";

export interface TripFormValues {
  destination: string;
  days: number;
  budget: string;
  interests: string[];
}

interface TripGeneratorFormProps {
  variant: "hero" | "compact";
  isGenerating: boolean;
  onGenerate: (values: TripFormValues) => Promise<void> | void;
  initialValues?: Partial<TripFormValues>;
}

const BUDGET_PRESETS = ["Budget", "Moderate", "Luxury"];

const INTEREST_OPTIONS = [
  "Food",
  "Nature",
  "History",
  "Adventure",
  "Beaches",
  "Culture",
  "Art",
  "Nightlife",
];

const QUICK_DESTINATIONS = [
  "Tokyo, Japan",
  "Amalfi Coast, Italy",
  "Kyoto, Japan",
  "Goa, India",
  "Reykjavik, Iceland",
];

export default function TripGeneratorForm({
  variant,
  isGenerating,
  onGenerate,
  initialValues,
}: TripGeneratorFormProps) {
  const [destination, setDestination] = useState(
    initialValues?.destination ?? "",
  );
  const [days, setDays] = useState(initialValues?.days ?? 3);
  const [budget, setBudget] = useState(initialValues?.budget ?? "Moderate");
  const [interests, setInterests] = useState<string[]>(
    initialValues?.interests ?? ["Food", "Culture"],
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedDestination = destination.trim();
    const trimmedBudget = budget.trim();

    if (!trimmedDestination) {
      setValidationError("Please enter a destination to plan your trip.");
      return;
    }
    if (!trimmedBudget) {
      setValidationError("Please select or enter a budget.");
      return;
    }

    setValidationError(null);
    await onGenerate({
      destination: trimmedDestination,
      days,
      budget: trimmedBudget,
      interests,
    });
  };

  if (variant === "compact") {
    return (
      <form
        onSubmit={handleSubmit}
        className="relative z-20 rounded-2xl border border-white/10 bg-slate-900/65 p-4 shadow-xl shadow-black/25 backdrop-blur-xl"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="compact-destination"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              Destination
            </label>
            <DestinationAutocomplete
              id="compact-destination"
              value={destination}
              onChange={setDestination}
              placeholder="e.g. Barcelona, Spain"
              disabled={isGenerating}
              inputClassName="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="compact-days"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Calendar className="h-3.5 w-3.5 text-indigo-400" />
              Days
            </label>
            <select
              id="compact-days"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              disabled={isGenerating}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d} className="bg-slate-900 text-white">
                  {d} {d === 1 ? "Day" : "Days"}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="compact-budget"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              Budget
            </label>
            <input
              id="compact-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Budget / Moderate / $1500"
              disabled={isGenerating}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-3">
            <motion.button
              type="submit"
              disabled={isGenerating}
              whileHover={{ scale: isGenerating ? 1 : 1.015 }}
              whileTap={{ scale: isGenerating ? 1 : 0.985 }}
              className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-80"
            >
              {isGenerating && (
                <span className="animate-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              )}
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Crafting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Trip</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {INTEREST_OPTIONS.map((interest) => {
            const active = interests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                disabled={isGenerating}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>

        {validationError && (
          <p className="mt-2 text-xs font-medium text-rose-400">
            {validationError}
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-20 rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-8"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -top-24 right-0 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute -bottom-24 left-0 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <div className="relative space-y-6">
        {/* Destination */}
        <div>
          <label
            htmlFor="hero-destination"
            className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200"
          >
            <MapPin className="h-4 w-4 text-cyan-400" />
            Where do you want to go?
          </label>
          <DestinationAutocomplete
            id="hero-destination"
            value={destination}
            onChange={setDestination}
            placeholder="e.g., Kyoto, Japan or Santorini, Greece"
            disabled={isGenerating}
            inputClassName="w-full rounded-xl border border-white/10 bg-slate-950/75 px-4 py-3.5 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
          />
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Try:</span>
            {QUICK_DESTINATIONS.map((place) => (
              <button
                key={place}
                type="button"
                onClick={() => setDestination(place)}
                disabled={isGenerating}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 disabled:opacity-50"
              >
                {place}
              </button>
            ))}
          </div>
        </div>

        {/* Days + Budget */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <span className="mb-2 flex items-center justify-between text-sm font-medium text-slate-200">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-400" />
                Trip Duration
              </span>
              <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-200">
                {days} {days === 1 ? "Day" : "Days"}
              </span>
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((value) => {
                const selected = days === value;
                return (
                  <motion.button
                    key={value}
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setDays(value)}
                    disabled={isGenerating}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      selected
                        ? "border-indigo-400/70 bg-gradient-to-b from-indigo-500/40 to-blue-500/30 text-white shadow-md shadow-indigo-500/20"
                        : "border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {value}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="hero-budget"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200"
            >
              <Wallet className="h-4 w-4 text-emerald-400" />
              Budget Style or Amount
            </label>
            <div className="mb-2 flex gap-2">
              {BUDGET_PRESETS.map((preset) => {
                const active = budget === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudget(preset)}
                    disabled={isGenerating}
                    className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition ${
                      active
                        ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                        : "border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="hero-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Or type a custom amount, e.g. $1,500"
              disabled={isGenerating}
              className="w-full rounded-xl border border-white/10 bg-slate-950/75 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60"
            />
          </div>
        </div>

        {/* Interests */}
        <div>
          <span className="mb-2.5 block text-sm font-medium text-slate-200">
            Interests &amp; Vibe
          </span>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((interest) => {
              const active = interests.includes(interest);
              return (
                <motion.button
                  key={interest}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => toggleInterest(interest)}
                  disabled={isGenerating}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-sm shadow-cyan-500/20"
                      : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/25 hover:text-slate-100"
                  }`}
                >
                  {interest}
                </motion.button>
              );
            })}
          </div>
        </div>

        {validationError && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm text-rose-200">
            {validationError}
          </p>
        )}

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={isGenerating}
          whileHover={{ scale: isGenerating ? 1 : 1.01 }}
          whileTap={{ scale: isGenerating ? 1 : 0.985 }}
          className={`relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 px-6 py-4 text-base font-semibold text-white shadow-xl shadow-blue-500/25 transition hover:brightness-110 disabled:cursor-not-allowed ${
            isGenerating ? "animate-pulse" : ""
          }`}
        >
          {isGenerating && (
            <span className="animate-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          )}
          {isGenerating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Building your personalized itinerary...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              <span>Generate Trip</span>
            </>
          )}
        </motion.button>
      </div>
    </form>
  );
}
