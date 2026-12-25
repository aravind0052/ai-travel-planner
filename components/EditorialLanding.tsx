"use client";

import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Map as MapIcon,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { useRef, useState } from "react";
import TripGeneratorForm, {
  type TripFormValues,
} from "@/components/TripGeneratorForm";
import type { CurrencyCode } from "@/types/travel";
import {
  EXPERIENCE_CAROUSEL,
  FEATURED_DESTINATIONS,
  HERO_SHOWCASE_IMAGE,
  type ExperienceItem,
  type FeaturedDestination,
} from "@/lib/showcaseData";

interface EditorialLandingProps {
  isGenerating: boolean;
  generateError: string | null;
  formValues: TripFormValues;
  formVersion: number;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onGenerate: (values: TripFormValues) => Promise<void> | void;
  onPickPreset: (values: TripFormValues) => void;
}

function EditorialPhoto({
  src,
  alt,
  className = "",
  fallbackClass = "from-[#0F4C3A] to-[#1A1A1A]",
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`absolute inset-0 bg-gradient-to-br ${fallbackClass}`}
        aria-hidden="true"
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const FEATURES = [
  {
    number: "01",
    title: "Curated Itineraries",
    description:
      "Day-by-day pacing tailored to your budget and interests—balancing iconic sights, neighborhood restaurants, and calm breathing room.",
    Icon: Compass,
  },
  {
    number: "02",
    title: "Interactive Route Maps",
    description:
      "Every single stop is geocoded onto a live OpenStreetMap canvas with numbered pins and chronological daily routes you can click to explore.",
    Icon: MapIcon,
  },
  {
    number: "03",
    title: "AI Travel Companion",
    description:
      "Ask to swap dinner for vegetarian fare, request local etiquette notes, or build a packing list with a concierge that reads your full plan.",
    Icon: MessageSquareText,
  },
];

export default function EditorialLanding({
  isGenerating,
  generateError,
  formValues,
  formVersion,
  currency,
  onCurrencyChange,
  onGenerate,
  onPickPreset,
}: EditorialLandingProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  // Subtle scroll-linked parallax on the full-bleed hero image
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  const scrollToPlannerAndFill = (values: TripFormValues) => {
    onPickPreset(values);
    heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDestinationClick = (dest: FeaturedDestination) => {
    scrollToPlannerAndFill({
      destination: dest.query,
      days: dest.days,
      budget: dest.budget,
      interests: dest.interests,
    });
  };

  const handleExperienceClick = (exp: ExperienceItem) => {
    scrollToPlannerAndFill({
      destination: exp.suggestedDestination,
      days: exp.days,
      budget: exp.budget,
      interests: exp.interests,
    });
  };

  const scrollCarousel = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const distance = direction === "left" ? -340 : 340;
    carouselRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <div className="bg-[#FAF9F6] text-[#1A1A1A]">
      {/* 1. Full-Bleed Cinematic Hero Section */}
      <section
        ref={heroRef}
        className="relative flex min-h-[92vh] w-full flex-col justify-between px-4 pb-10 pt-28 sm:px-6 sm:pb-14 lg:pt-32"
      >
        {/* Background Photo + Ken Burns + Scroll Parallax */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#152820]">
          <motion.div
            style={{ y: heroParallaxY }}
            className="absolute inset-0 -bottom-16 -top-8"
          >
            {!heroImageFailed ? (
              <motion.img
                src={HERO_SHOWCASE_IMAGE}
                alt="Dramatic mountain valley at golden hour"
                initial={{ scale: 1.0 }}
                animate={{ scale: 1.1 }}
                transition={{
                  duration: 24,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }}
                onError={() => setHeroImageFailed(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#0F4C3A] via-[#1C3A32] to-[#1A1A1A]" />
            )}
          </motion.div>

          {/* Editorial dark scrim overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/70" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#FAF9F6]/15 to-transparent" />
        </div>

        {/* Center Hero Headline */}
        <motion.div
          style={{ opacity: heroTextOpacity }}
          className="relative z-10 mx-auto my-auto flex max-w-4xl flex-col items-center py-8 text-center sm:py-12"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/95 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F4C4B3]" />
            Intelligent Editorial Travel Planner
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-[68px]"
          >
            Every Journey,{" "}
            <span className="italic font-medium text-[#F5EDE1]">
              Thoughtfully Mapped
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            From sun-drenched coasts to misty alpine passes—craft a bespoke
            day-by-day itinerary with live route pins and a local-minded AI
            concierge.
          </motion.p>
        </motion.div>

        {/* Floating Trip Search Bar tucked neatly at bottom of hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24 }}
          className="relative z-20 mx-auto w-full max-w-5xl"
        >
          <TripGeneratorForm
            key={formVersion}
            variant="hero"
            isGenerating={isGenerating}
            onGenerate={onGenerate}
            initialValues={formValues}
            currency={currency}
            onCurrencyChange={onCurrencyChange}
          />

          {generateError && (
            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-[#C45C3E]/40 bg-white/95 px-4 py-3 text-sm font-medium text-[#8F3A22] shadow-lg">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#C45C3E]" />
              <span>{generateError}</span>
            </div>
          )}
        </motion.div>
      </section>

      {/* 2. Featured Destinations Asymmetric Bento Grid */}
      <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C45C3E]">
              Featured Destinations
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">
              Where to wander next
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5C574E]">
            Select any destination below to pre-fill the planner and craft your
            custom itinerary in moments.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
          {FEATURED_DESTINATIONS.map((dest, index) => (
            <motion.button
              key={dest.id}
              type="button"
              onClick={() => handleDestinationClick(dest)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
              className={`group relative overflow-hidden rounded-3xl border border-[#E6E0D4] bg-[#24322B] text-left shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1A1A1A]/12 ${dest.bentoClass}`}
            >
              <EditorialPhoto
                src={dest.imageUrl}
                alt={dest.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10 transition-opacity duration-300 group-hover:from-black/85" />

              <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                    {dest.category}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1A1A1A] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E6E0D4]">
                    {dest.region} · {dest.days} days
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-white sm:text-3xl">
                    {dest.name}
                  </h3>
                  <p className="max-w-md text-xs leading-relaxed text-white/85 sm:text-sm">
                    {dest.tagline}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 3. Explore by Experience (Horizontal Scroll Carousel) */}
      <section className="border-y border-[#E6E0D4] bg-[#F4F1EA] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="mb-8 flex items-end justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F4C3A]">
                Explore by Experience
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1A1A1A] sm:text-4xl">
                Travel by mood &amp; rhythm
              </h2>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                aria-label="Scroll experiences left"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8D1C4] bg-white text-[#1A1A1A] transition hover:border-[#0F4C3A] hover:text-[#0F4C3A]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                aria-label="Scroll experiences right"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8D1C4] bg-white text-[#1A1A1A] transition hover:border-[#0F4C3A] hover:text-[#0F4C3A]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          <div
            ref={carouselRef}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-5 sm:px-0"
          >
            {EXPERIENCE_CAROUSEL.map((exp, index) => (
              <motion.button
                key={exp.id}
                type="button"
                onClick={() => handleExperienceClick(exp)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="group relative h-[360px] w-[270px] shrink-0 snap-start overflow-hidden rounded-3xl border border-[#E6E0D4] bg-[#24322B] text-left shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#1A1A1A]/12 sm:w-[300px]"
              >
                <EditorialPhoto
                  src={exp.imageUrl}
                  alt={exp.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="relative flex h-full flex-col justify-end p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E6E0D4]">
                    Try {exp.suggestedDestination}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-white">
                    {exp.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/85">{exp.subtitle}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive 3-Column Editorial Feature Strip */}
      <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-12 max-w-2xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C45C3E]">
            The WanderAI Method
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#1A1A1A] sm:text-4xl">
            Designed like a travel journal, powered by live maps &amp; AI.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.Icon;
            return (
              <motion.article
                key={feature.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -3 }}
                className="group flex flex-col justify-between rounded-3xl border border-[#E6E0D4] bg-white p-7 shadow-sm transition-shadow hover:shadow-lg hover:shadow-[#1A1A1A]/6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl font-medium italic text-[#C45C3E]">
                      {feature.number}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECF4F0] text-[#0F4C3A] transition group-hover:bg-[#0F4C3A] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-6 font-serif text-xl font-bold text-[#1A1A1A]">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C574E]">
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Subtle Editorial Footer */}
      <footer className="border-t border-[#E6E0D4] bg-[#F4F1EA]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-[#6E685E] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-serif text-base font-bold text-[#1A1A1A]">
              Wander<span className="text-[#C45C3E]">AI</span>
            </span>
            <span>·</span>
            <span>Every journey, thoughtfully mapped.</span>
          </div>
          <span>Powered by Gemini, OpenStreetMap &amp; Unsplash photography.</span>
        </div>
      </footer>
    </div>
  );
}
