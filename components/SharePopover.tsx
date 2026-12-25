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
        whileHover={{ scale: isEnabled ? 1.02 : 1 }}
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
        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
          isEnabled
            ? "border-[#E6E0D4] bg-white text-[#1A1A1A] hover:border-[#0F4C3A] hover:text-[#0F4C3A]"
            : "cursor-not-allowed border-[#E6E0D4] bg-[#F3EFE7]/70 text-[#9A9387]"
        }`}
      >
        <Share2 className="h-3.5 w-3.5" />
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
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-[#E6E0D4] bg-white p-2 shadow-2xl shadow-[#1A1A1A]/15"
          >
            <div className="px-2.5 pb-2 pt-1.5">
              <p className="font-serif text-sm font-semibold text-[#1A1A1A]">
                Share this itinerary
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#6E685E]">
                /share/{tripId}
              </p>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleCopyLink()}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-[#1A1A1A] transition hover:bg-[#FAF9F6]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECF4F0] text-[#0F4C3A]">
                  {justCopied ? (
                    <Check className="h-4 w-4" />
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
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-medium text-[#1A1A1A] transition hover:bg-[#ECF4F0]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECF4F0] text-[#0F4C3A]">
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
