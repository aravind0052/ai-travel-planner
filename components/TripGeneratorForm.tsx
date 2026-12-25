"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Loader2,
  MapPin,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type { CurrencyCode } from "@/types/travel";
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
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

function CurrencyToggle({
  currency,
  onChange,
  disabled,
}: {
  currency: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
  disabled: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Preferred currency"
      className="inline-flex shrink-0 items-center rounded-full border border-[#E6E0D4] bg-[#F3EFE7] p-0.5"
    >
      {(["INR", "USD"] as CurrencyCode[]).map((code) => {
        const active = currency === code;
        return (
          <button
            key={code}
            type="button"
            disabled={disabled}
            onClick={() => onChange(code)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
              active
                ? "bg-[#0F4C3A] text-white shadow-sm"
                : "text-[#5C574E] hover:text-[#1A1A1A]"
            }`}
          >
            {code === "INR" ? "₹ INR" : "$ USD"}
          </button>
        );
      })}
    </div>
  );
}

const BUDGET_PRESETS = ["Budget", "Moderate", "Luxury"];

const INTEREST_OPTIONS = [
  "Food",
  "Nature",
  "History",
  "Adventure",
  "Beaches",
  "Culture",
  "Mountains",
  "Art",
];

export default function TripGeneratorForm({
  variant,
  isGenerating,
  onGenerate,
  initialValues,
  currency,
  onCurrencyChange,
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
        className="relative z-20 rounded-2xl border border-[#E6E0D4] bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="compact-destination"
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C574E]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0F4C3A]" />
              Destination
            </label>
            <DestinationAutocomplete
              id="compact-destination"
              value={destination}
              onChange={setDestination}
              placeholder="Where to next?"
              disabled={isGenerating}
              inputClassName="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#1A1A1A] placeholder:text-[#9A9387] outline-none transition focus:border-[#0F4C3A] focus:bg-white focus:ring-2 focus:ring-[#0F4C3A]/10 disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="compact-days"
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C574E]"
            >
              <Calendar className="h-3.5 w-3.5 text-[#0F4C3A]" />
              Duration
            </label>
            <select
              id="compact-days"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              disabled={isGenerating}
              className="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#1A1A1A] outline-none transition focus:border-[#0F4C3A] focus:bg-white focus:ring-2 focus:ring-[#0F4C3A]/10 disabled:opacity-60"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d} {d === 1 ? "Day" : "Days"}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="compact-budget"
              className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C574E]"
            >
              <Wallet className="h-3.5 w-3.5 text-[#0F4C3A]" />
              Budget
            </label>
            <input
              id="compact-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={
                currency === "INR"
                  ? "Moderate or ₹25,000"
                  : "Moderate or $1,500"
              }
              disabled={isGenerating}
              className="w-full rounded-xl border border-[#E6E0D4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#1A1A1A] placeholder:text-[#9A9387] outline-none transition focus:border-[#0F4C3A] focus:bg-white focus:ring-2 focus:ring-[#0F4C3A]/10 disabled:opacity-60"
            />
          </div>

          <div className="md:col-span-3">
            <motion.button
              type="submit"
              disabled={isGenerating}
              whileHover={{ scale: isGenerating ? 1 : 1.01 }}
              whileTap={{ scale: isGenerating ? 1 : 0.985 }}
              className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#0F4C3A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14614A] disabled:cursor-not-allowed disabled:opacity-80"
            >
              {isGenerating && (
                <span className="animate-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              )}
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Crafting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Plan Trip</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {INTEREST_OPTIONS.map((interest) => {
              const active = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  disabled={isGenerating}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#0F4C3A] bg-[#0F4C3A] text-white"
                      : "border-[#E6E0D4] bg-[#FAF9F6] text-[#5C574E] hover:border-[#0F4C3A]/40 hover:text-[#1A1A1A]"
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
          <CurrencyToggle
            currency={currency}
            onChange={onCurrencyChange}
            disabled={isGenerating}
          />
        </div>

        {validationError && (
          <p className="mt-2.5 text-xs font-medium text-[#C45C3E]">
            {validationError}
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-30 rounded-3xl border border-[#E6E0D4] bg-white/95 p-4 shadow-2xl shadow-[#1A1A1A]/15 backdrop-blur-xl sm:p-5"
    >
      {/* Floating horizontal search bar */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center lg:gap-0 lg:divide-x lg:divide-[#E6E0D4]">
        {/* Destination */}
        <div className="lg:col-span-4 lg:pr-4">
          <label
            htmlFor="hero-destination"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#6E685E]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#C45C3E]" />
            Destination
          </label>
          <DestinationAutocomplete
            id="hero-destination"
            value={destination}
            onChange={setDestination}
            placeholder="Try Goa, Kyoto, or Jaipur"
            disabled={isGenerating}
            inputClassName="w-full rounded-xl bg-transparent py-1.5 text-base font-semibold text-[#1A1A1A] placeholder:font-normal placeholder:text-[#9A9387] outline-none disabled:opacity-60"
          />
        </div>

        {/* Days */}
        <div className="lg:col-span-2 lg:px-4">
          <label
            htmlFor="hero-days"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#6E685E]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#0F4C3A]" />
            Duration
          </label>
          <select
            id="hero-days"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            disabled={isGenerating}
            className="w-full cursor-pointer bg-transparent py-1.5 text-base font-semibold text-[#1A1A1A] outline-none disabled:opacity-60"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? "Day" : "Days"}
              </option>
            ))}
          </select>
        </div>

        {/* Budget */}
        <div className="lg:col-span-3 lg:px-4">
          <label
            htmlFor="hero-budget"
            className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#6E685E]"
          >
            <Wallet className="h-3.5 w-3.5 text-[#0F4C3A]" />
            Budget
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="hero-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={
                currency === "INR"
                  ? "Moderate or ₹25,000"
                  : "Moderate or $1,500"
              }
              disabled={isGenerating}
              className="w-full bg-transparent py-1.5 text-base font-semibold text-[#1A1A1A] placeholder:font-normal placeholder:text-[#9A9387] outline-none disabled:opacity-60"
            />
          </div>
          <div className="mt-0.5 flex gap-1">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBudget(preset)}
                disabled={isGenerating}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  budget === preset
                    ? "bg-[#0F4C3A] text-white"
                    : "bg-[#F3EFE7] text-[#5C574E] hover:bg-[#E6E0D4]"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Submit CTA */}
        <div className="pt-1 lg:col-span-3 lg:pl-4 lg:pt-0">
          <motion.button
            type="submit"
            disabled={isGenerating}
            whileHover={{ scale: isGenerating ? 1 : 1.015 }}
            whileTap={{ scale: isGenerating ? 1 : 0.985 }}
            className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#0F4C3A] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-[#0F4C3A]/20 transition hover:bg-[#14614A] disabled:cursor-not-allowed disabled:opacity-85"
          >
            {isGenerating && (
              <span className="animate-shimmer pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            )}
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Curating Itinerary...</span>
              </>
            ) : (
              <>
                <span>Generate Trip</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Interests chip row + Currency toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6E0D4]/80 pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6E685E]">
            Interests:
          </span>
          {INTEREST_OPTIONS.map((interest) => {
            const active = interests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                disabled={isGenerating}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#0F4C3A] bg-[#ECF4F0] text-[#0F4C3A]"
                    : "border-[#E6E0D4] bg-white text-[#5C574E] hover:border-[#0F4C3A]/40 hover:text-[#1A1A1A]"
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>

        <CurrencyToggle
          currency={currency}
          onChange={onCurrencyChange}
          disabled={isGenerating}
        />
      </div>

      {validationError && (
        <p className="mt-3 rounded-xl bg-[#FBEEE9] px-3.5 py-2 text-xs font-medium text-[#C45C3E]">
          {validationError}
        </p>
      )}
    </form>
  );
}
