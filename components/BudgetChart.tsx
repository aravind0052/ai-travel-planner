"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, PieChart as PieChartIcon } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { ActivityType, CurrencyCode, TripPlan } from "@/types/travel";

interface BudgetChartProps {
  trip: TripPlan;
  currency?: CurrencyCode;
}

const CATEGORY_CONFIG: Record<
  ActivityType,
  { label: string; color: string; dotClass: string }
> = {
  hotel: {
    label: "Hotels",
    color: "#6D4C7D",
    dotClass: "bg-[#6D4C7D]",
  },
  restaurant: {
    label: "Dining",
    color: "#C45C3E",
    dotClass: "bg-[#C45C3E]",
  },
  attraction: {
    label: "Attractions",
    color: "#2B5B84",
    dotClass: "bg-[#2B5B84]",
  },
  activity: {
    label: "Activities",
    color: "#0F4C3A",
    dotClass: "bg-[#0F4C3A]",
  },
};

function resolveCurrency(
  trip: TripPlan,
  preferred?: CurrencyCode,
): { code: CurrencyCode; symbol: string } {
  if (preferred) {
    return {
      code: preferred,
      symbol: preferred === "USD" ? "$" : "₹",
    };
  }

  const candidates = [
    trip.budget,
    ...trip.itinerary.flatMap((day) =>
      day.activities.map((a) => a.estimatedCost),
    ),
  ];

  for (const text of candidates) {
    if (/₹|INR|Rs\.?/i.test(text)) {
      return { code: "INR", symbol: "₹" };
    }
    if (/\$|USD/i.test(text)) {
      return { code: "USD", symbol: "$" };
    }
  }
  return { code: "INR", symbol: "₹" };
}

export function parseEstimatedCost(raw: string): number {
  const normalized = raw.trim().toLowerCase();
  if (
    !normalized ||
    normalized === "free" ||
    normalized.includes("complimentary") ||
    normalized.includes("no cost")
  ) {
    return 0;
  }

  const matches = normalized.match(/\d[\d,]*(?:\.\d+)?/g);
  if (!matches || matches.length === 0) {
    return 0;
  }

  const values = matches
    .map((token) => Number(token.replace(/,/g, "")))
    .filter((num) => Number.isFinite(num) && num >= 0);

  if (values.length === 0) return 0;

  if (values.length >= 2 && /[-–—]|to/.test(normalized)) {
    return (values[0] + values[1]) / 2;
  }

  return values[0];
}

function formatMoney(amount: number, currency: CurrencyCode): string {
  const symbol = currency === "USD" ? "$" : "₹";
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return `${symbol}${Math.round(amount).toLocaleString(locale)}`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      name: string;
      value: number;
      color: string;
      percent: number;
    };
  }>;
  currency: CurrencyCode;
}

function ChartTooltip({ active, payload, currency }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#E6E0D4] bg-white px-3 py-2 text-xs shadow-lg">
      <div className="flex items-center gap-2 font-semibold text-[#1A1A1A]">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.name}</span>
      </div>
      <div className="mt-1 flex items-center gap-2 text-[#5C574E]">
        <span className="font-semibold text-[#0F4C3A]">
          {formatMoney(item.value, currency)}
        </span>
        <span>•</span>
        <span>{item.percent.toFixed(0)}%</span>
      </div>
    </div>
  );
}

export default function BudgetChart({
  trip,
  currency: preferredCurrency,
}: BudgetChartProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const { currency, total, allCategories, chartData } = useMemo(() => {
    const resolved = resolveCurrency(trip, preferredCurrency);
    const totals: Record<ActivityType, number> = {
      hotel: 0,
      restaurant: 0,
      attraction: 0,
      activity: 0,
    };

    for (const dayPlan of trip.itinerary) {
      for (const activity of dayPlan.activities) {
        totals[activity.type] += parseEstimatedCost(activity.estimatedCost);
      }
    }

    const sum = Object.values(totals).reduce((acc, value) => acc + value, 0);

    const categories = (Object.keys(CATEGORY_CONFIG) as ActivityType[]).map(
      (type) => ({
        type,
        name: CATEGORY_CONFIG[type].label,
        value: totals[type],
        color: CATEGORY_CONFIG[type].color,
        dotClass: CATEGORY_CONFIG[type].dotClass,
        percent: sum > 0 ? (totals[type] / sum) * 100 : 0,
      }),
    );

    return {
      currency: resolved.code,
      total: sum,
      allCategories: categories,
      chartData: categories.filter((c) => c.value > 0),
    };
  }, [trip, preferredCurrency]);

  return (
    <div className="no-print overflow-hidden rounded-2xl border border-[#E6E0D4] bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[#FAF9F6]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECF4F0] text-[#0F4C3A]">
            <PieChartIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
              Budget Breakdown
            </h3>
            <p className="text-xs text-[#5C574E]">
              Estimated total:{" "}
              <span className="font-semibold text-[#0F4C3A]">
                {formatMoney(total, currency)}
              </span>
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 text-[#6E685E] transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="budget-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-[#E6E0D4]"
          >
            {total === 0 ? (
              <div className="px-5 py-6 text-center text-sm text-[#5C574E]">
                Most stops in this itinerary are free or have no numeric cost
                estimates.
              </div>
            ) : (
              <div className="grid grid-cols-1 items-center gap-4 p-5 sm:grid-cols-12">
                {/* Donut Chart */}
                <div className="relative h-48 w-full sm:col-span-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.type} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip currency={currency} />} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6E685E]">
                      Est. Total
                    </span>
                    <span className="font-serif text-lg font-bold text-[#1A1A1A]">
                      {formatMoney(total, currency)}
                    </span>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-2 sm:col-span-6">
                  {allCategories.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E6E0D4]/80 bg-[#FAF9F6] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                        />
                        <span className="font-medium text-[#1A1A1A]">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#1A1A1A]">
                          {formatMoney(item.value, currency)}
                        </span>
                        <span className="w-8 text-right text-[#6E685E]">
                          {item.percent.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                  <p className="px-1 pt-0.5 text-[11px] text-[#6E685E]">
                    Based on estimated per-stop costs (ranges averaged).
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
