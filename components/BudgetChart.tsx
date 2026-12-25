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
import type { ActivityType, TripPlan } from "@/types/travel";

interface BudgetChartProps {
  trip: TripPlan;
}

const CATEGORY_CONFIG: Record<
  ActivityType,
  { label: string; color: string; dotClass: string }
> = {
  hotel: {
    label: "Hotels",
    color: "#a855f7",
    dotClass: "bg-purple-500",
  },
  restaurant: {
    label: "Dining",
    color: "#f97316",
    dotClass: "bg-orange-500",
  },
  attraction: {
    label: "Attractions",
    color: "#3b82f6",
    dotClass: "bg-blue-500",
  },
  activity: {
    label: "Activities",
    color: "#10b981",
    dotClass: "bg-emerald-500",
  },
};

function detectCurrencySymbol(trip: TripPlan): string {
  const candidates = [
    trip.budget,
    ...trip.itinerary.flatMap((day) =>
      day.activities.map((a) => a.estimatedCost),
    ),
  ];

  const symbolMap: Array<[RegExp, string]> = [
    [/₹|INR|Rs\.?/i, "₹"],
    [/€|EUR/i, "€"],
    [/£|GBP/i, "£"],
    [/¥|JPY|CNY/i, "¥"],
    [/\$|USD/i, "$"],
  ];

  for (const text of candidates) {
    for (const [pattern, symbol] of symbolMap) {
      if (pattern.test(text)) return symbol;
    }
  }
  return "$";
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

  // Extract all numbers (allowing commas and decimals)
  const matches = normalized.match(/\d[\d,]*(?:\.\d+)?/g);
  if (!matches || matches.length === 0) {
    return 0;
  }

  const values = matches
    .map((token) => Number(token.replace(/,/g, "")))
    .filter((num) => Number.isFinite(num) && num >= 0);

  if (values.length === 0) return 0;

  // For ranges like "$20 - $40" or "$20–$40", average the first two numbers
  if (values.length >= 2 && /[-–—]|to/.test(normalized)) {
    return (values[0] + values[1]) / 2;
  }

  return values[0];
}

function formatMoney(amount: number, symbol: string): string {
  return `${symbol}${Math.round(amount).toLocaleString()}`;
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
  currency: string;
}

function ChartTooltip({ active, payload, currency }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-white/15 bg-[#0b1120]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-xl">
      <div className="flex items-center gap-2 font-semibold text-white">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.name}</span>
      </div>
      <div className="mt-1 flex items-center gap-2 text-slate-300">
        <span className="font-semibold text-emerald-300">
          {formatMoney(item.value, currency)}
        </span>
        <span className="text-slate-500">•</span>
        <span>{item.percent.toFixed(0)}%</span>
      </div>
    </div>
  );
}

export default function BudgetChart({ trip }: BudgetChartProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const { currency, total, allCategories, chartData } = useMemo(() => {
    const symbol = detectCurrencySymbol(trip);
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
      currency: symbol,
      total: sum,
      allCategories: categories,
      chartData: categories.filter((c) => c.value > 0),
    };
  }, [trip]);

  return (
    <div className="no-print overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 shadow-xl shadow-black/25 backdrop-blur-xl">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 text-emerald-300 ring-1 ring-emerald-400/25">
            <PieChartIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Budget Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Estimated total:{" "}
              <span className="font-semibold text-emerald-300">
                {formatMoney(total, currency)}
              </span>
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${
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
            className="overflow-hidden border-t border-white/10"
          >
            {total === 0 ? (
              <div className="px-5 py-6 text-center text-sm text-slate-400">
                Most activities in this itinerary are listed as free or have no
                numeric cost estimates.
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
                        stroke="rgba(7, 11, 20, 0.7)"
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
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Est. Total
                    </span>
                    <span className="text-lg font-bold text-white">
                      {formatMoney(total, currency)}
                    </span>
                  </div>
                </div>

                {/* Legend */}
                <div className="space-y-2.5 sm:col-span-6">
                  {allCategories.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                        />
                        <span className="font-medium text-slate-200">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">
                          {formatMoney(item.value, currency)}
                        </span>
                        <span className="w-9 text-right text-slate-400">
                          {item.percent.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                  <p className="px-1 text-[11px] text-slate-500">
                    Sum of estimated per-stop costs (ranges averaged; free stops
                    counted as 0).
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
