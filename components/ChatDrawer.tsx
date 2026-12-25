"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage, TripPlan } from "@/types/travel";

interface ChatDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  trip: TripPlan | null;
  messages: ChatMessage[];
  isSending: boolean;
  isPersisted: boolean;
  error: string | null;
  onSendMessage: (message: string) => Promise<void> | void;
}

const QUICK_PROMPTS = [
  "Swap dinner for a veg spot",
  "Local safety tips",
  "Pack checklist",
  "Budget-saving tips",
];

export default function ChatDrawer({
  isOpen,
  onToggle,
  trip,
  messages,
  isSending,
  isPersisted,
  error,
  onSendMessage,
}: ChatDrawerProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen]);

  const submitMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    setInput("");
    await onSendMessage(trimmed);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitMessage(input);
  };

  return (
    <div className="no-print pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="chat-panel"
            role="dialog"
            aria-label="AI Travel Assistant"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto flex h-[min(560px,calc(100vh-7.5rem))] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b1120]/90 shadow-2xl shadow-black/60 backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-white shadow-md shadow-cyan-500/25">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    WanderAI Assistant
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="truncate max-w-[175px]">
                      {trip ? `Context: ${trip.destination}` : "General Travel Mode"}
                    </span>
                    {isPersisted && (
                      <span
                        title="Chat history auto-saves to MongoDB"
                        className="ml-1 inline-flex items-center gap-0.5 text-emerald-300"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggle}
                aria-label="Close AI Travel Assistant"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-300">
                  <p className="font-medium text-white">
                    Ask me anything about your trip ✨
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {trip
                      ? `I can see your full ${trip.days}-day itinerary for ${trip.destination}. Ask about food swaps, transit, timings, costs, or safety tips.`
                      : "Generate an itinerary for tailored day-by-day answers, or ask a general travel question right now."}
                  </p>
                </div>
              )}

              {messages.map((msg, idx) => {
                const isUser = msg.role === "user";
                return (
                  <motion.div
                    key={`${idx}-${msg.role}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-end gap-2 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-br-sm bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/15"
                          : "rounded-bl-sm border border-white/10 bg-white/[0.06] text-slate-200"
                      }`}
                    >
                      {msg.content}
                    </div>

                    {isUser && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/30">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {isSending && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-end gap-2"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" />
                  </div>
                </motion.div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/5 px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => submitMessage(prompt)}
                  className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/15 hover:text-cyan-100 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-slate-950/60 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your itinerary..."
                disabled={isSending}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-60"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-white shadow-md shadow-cyan-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </motion.button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        type="button"
        onClick={onToggle}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className="pointer-events-auto group flex items-center gap-2.5 rounded-full border border-cyan-300/30 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-cyan-500/30 transition hover:brightness-110"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close AI</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
            <span>Ask Travel AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
