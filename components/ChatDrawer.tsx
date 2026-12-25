"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Compass,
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
            aria-label="AI Travel Companion"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto flex h-[min(560px,calc(100vh-7.5rem))] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-[#E6E0D4] bg-[#FAF9F6] shadow-2xl shadow-[#1A1A1A]/20"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6E0D4] bg-white px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C3A] text-white">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-serif text-base font-bold leading-tight text-[#1A1A1A]">
                    Travel Concierge
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#5C574E]">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0F4C3A]" />
                    <span className="max-w-[180px] truncate">
                      {trip ? trip.destination : "General Travel Mode"}
                    </span>
                    {isPersisted && (
                      <span
                        title="Chat history auto-saves to MongoDB"
                        className="ml-0.5 text-[#0F4C3A]"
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
                aria-label="Close AI Travel Companion"
                className="rounded-lg p-1.5 text-[#6E685E] transition hover:bg-[#F3EFE7] hover:text-[#1A1A1A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <div className="rounded-2xl border border-[#E6E0D4] bg-white p-4 text-sm leading-relaxed text-[#5C574E] shadow-sm">
                  <p className="font-serif text-base font-semibold text-[#1A1A1A]">
                    How can I help plan your trip?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">
                    {trip
                      ? `I have your ${trip.days}-day itinerary for ${trip.destination} right in front of me. Ask about restaurant swaps, timings, packing, or local tips.`
                      : "Generate a trip for personalized itinerary advice, or ask any general travel question right now."}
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
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ECF4F0] text-[#0F4C3A]">
                        <Compass className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-br-sm bg-[#0F4C3A] text-white shadow-sm"
                          : "rounded-bl-sm border border-[#E6E0D4] bg-white text-[#1A1A1A] shadow-sm"
                      }`}
                    >
                      {msg.content}
                    </div>

                    {isUser && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FBEEE9] text-[#C45C3E]">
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
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ECF4F0] text-[#0F4C3A]">
                    <Compass className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-[#E6E0D4] bg-white px-3.5 py-3 shadow-sm">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F4C3A] [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F4C3A] [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F4C3A]" />
                  </div>
                </motion.div>
              )}

              {error && (
                <div className="rounded-xl border border-[#C45C3E]/30 bg-[#FBEEE9] px-3 py-2 text-xs font-medium text-[#8F3A22]">
                  {error}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#E6E0D4] bg-white/70 px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => submitMessage(prompt)}
                  className="shrink-0 rounded-full border border-[#E6E0D4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C574E] transition hover:border-[#0F4C3A] hover:text-[#0F4C3A] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E6E0D4] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your itinerary..."
                disabled={isSending}
                className="flex-1 rounded-full border border-[#E6E0D4] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1A1A1A] placeholder:text-[#9A9387] outline-none transition focus:border-[#0F4C3A] focus:bg-white focus:ring-2 focus:ring-[#0F4C3A]/10 disabled:opacity-60"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F4C3A] text-white shadow-sm transition hover:bg-[#14614A] disabled:cursor-not-allowed disabled:opacity-45"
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
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className="pointer-events-auto group flex items-center gap-2 rounded-full bg-[#0F4C3A] px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-[#0F4C3A]/25 transition hover:bg-[#14614A]"
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" />
            <span>Close</span>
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
