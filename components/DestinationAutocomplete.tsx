"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MapPin } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

interface PhotonFeature {
  properties?: {
    name?: string;
    city?: string;
    state?: string;
    country?: string;
    type?: string;
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

interface Suggestion {
  id: string;
  primary: string;
  secondary: string;
  label: string;
}

interface DestinationAutocompleteProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  inputClassName?: string;
}

function formatPhotonFeatures(features: PhotonFeature[]): Suggestion[] {
  const seen = new Set<string>();
  const suggestions: Suggestion[] = [];

  for (const feature of features) {
    const props = feature.properties;
    if (!props) continue;

    const rawParts = [props.name, props.state, props.country]
      .map((part) => part?.trim())
      .filter((part): part is string => Boolean(part));

    // If name is missing, fall back to city
    if (rawParts.length === 0 && props.city?.trim()) {
      rawParts.push(props.city.trim());
    }

    // Deduplicate parts case-insensitively (e.g. "Singapore, Singapore")
    const uniqueParts: string[] = [];
    const seenParts = new Set<string>();
    for (const part of rawParts) {
      const key = part.toLowerCase();
      if (!seenParts.has(key)) {
        seenParts.add(key);
        uniqueParts.push(part);
      }
    }

    if (uniqueParts.length === 0) continue;

    const label = uniqueParts.join(", ");
    const labelKey = label.toLowerCase();
    if (seen.has(labelKey)) continue;
    seen.add(labelKey);

    suggestions.push({
      id: labelKey,
      primary: uniqueParts[0],
      secondary: uniqueParts.slice(1).join(", "),
      label,
    });
  }

  return suggestions;
}

export default function DestinationAutocomplete({
  id,
  value,
  onChange,
  placeholder,
  disabled = false,
  inputClassName = "",
}: DestinationAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipNextFetchRef = useRef(false);

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  // Debounced live fetch from Photon OpenStreetMap API
  useEffect(() => {
    if (disabled) return;

    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const query = value.trim();
    if (query.length === 0) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=en`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          setSuggestions([]);
          setIsOpen(false);
          return;
        }
        const data = (await response.json()) as PhotonResponse;
        const formatted = formatPhotonFeatures(data.features ?? []);
        setSuggestions(formatted);
        setActiveIndex(-1);
        const isInputFocused = document.activeElement === inputRef.current;
        setIsOpen(isInputFocused && formatted.length > 0);
      } catch {
        // Silently ignore abort/network errors so manual typing always works
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setIsOpen(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, disabled]);

  const handleSelect = (suggestion: Suggestion) => {
    skipNextFetchRef.current = true;
    onChange(suggestion.label);
    setSuggestions([]);
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const handleInputChange = (nextValue: string) => {
    onChange(nextValue);
    if (!nextValue.trim()) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      setActiveIndex(-1);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      if (suggestions.length === 0) return;
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      if (!isOpen || suggestions.length === 0) return;
      event.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1,
      );
      return;
    }

    if (event.key === "Enter" && isOpen && activeIndex >= 0) {
      const selected = suggestions[activeIndex];
      if (selected) {
        event.preventDefault();
        handleSelect(selected);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          autoComplete="off"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0 && value.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`${inputClassName} pr-9`}
        />

        {isLoading && (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-cyan-400" />
        )}
      </div>

      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.ul
            id={`${id}-listbox`}
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-64 overflow-y-auto rounded-xl border border-white/15 bg-[#0d1526]/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-2xl"
          >
            {suggestions.map((suggestion, index) => {
              const isHighlighted = index === activeIndex;
              return (
                <li
                  key={suggestion.id}
                  role="option"
                  aria-selected={isHighlighted}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(e) => {
                      // Prevent input blur before selection runs
                      e.preventDefault();
                      handleSelect(suggestion);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                      isHighlighted
                        ? "bg-cyan-500/20 text-white"
                        : "text-slate-200 hover:bg-white/[0.06]"
                    }`}
                  >
                    <MapPin
                      className={`h-4 w-4 shrink-0 ${
                        isHighlighted ? "text-cyan-300" : "text-slate-400"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium leading-snug">
                        {suggestion.primary}
                      </p>
                      {suggestion.secondary && (
                        <p className="truncate text-xs text-slate-400">
                          {suggestion.secondary}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
