"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface SharePopoverProps {
  tripId: string | null;
  destination: string;
  onCopied: () => void;
  onCopyError: () => void;
}

export default function SharePopover({
  tripId,
  destination,
  onCopied,
  onCopyError,
}: SharePopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const getShareUrl = () => {
    if (!tripId || typeof window === "undefined") return "";
    return `${window.location.origin}/share/${tripId}`;
  };

  const handleCopyLink = async () => {
    const shareUrl = getShareUrl();
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setJustCopied(true);
      onCopied();
      setTimeout(() => {
        setJustCopied(false);
        setIsOpen(false);
      }, 900);
    } catch {
      onCopyError();
    }
  };

  const handleShareWhatsApp = () => {
    const shareUrl = getShareUrl();
    if (!shareUrl) return;
    const text = `Check out my AI-planned trip to ${destination}! ${shareUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setIsOpen(false);
  };

  const isEnabled = Boolean(tripId);

  return (
    <div ref={containerRef} className="relative">
      <motion.button
        type="button"
        whileHover={{ scale: isEnabled ? 1.03 : 1 }}
        whileTap={{ scale: isEnabled ? 0.97 : 1 }}
        onClick={() => {
          if (isEnabled) setIsOpen((prev) => !prev);
        }}
        disabled={!isEnabled}
        title={
          isEnabled
            ? "Share this itinerary"
            : "Save your trip first to get a shareable link"
        }
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
          isEnabled
            ? "border-cyan-400/35 bg-cyan-500/15 text-cyan-100 hover:border-cyan-400/60 hover:bg-cyan-500/25"
            : "cursor-not-allowed border-white/10 bg-white/[0.03] text-slate-500"
        }`}
      >
        <Share2 className="h-4 w-4" />
        <span className="hidden sm:inline">Share</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && isEnabled && (
          <motion.div
            key="share-popover"
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-white/15 bg-[#0d1526]/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-2xl"
          >
            <div className="px-2.5 pb-2 pt-1.5">
              <p className="text-xs font-semibold text-white">
                Share this trip
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-400">
                /share/{tripId}
              </p>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleCopyLink()}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-slate-100 transition hover:bg-white/10"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                  {justCopied ? (
                    <Check className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </span>
                <span>{justCopied ? "Copied!" : "Copy Link"}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={handleShareWhatsApp}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-slate-100 transition hover:bg-emerald-500/15"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>Share on WhatsApp</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
