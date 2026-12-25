import mongoose from "mongoose";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import SharedTripView from "@/components/SharedTripView";
import { connectToDatabase } from "@/lib/mongodb";
import Trip from "@/models/Trip";
import type { TripPlan } from "@/types/travel";

interface SharePageProps {
  params: Promise<{ id: string }>;
}

const loadSharedTrip = cache(async (id: string): Promise<TripPlan | null> => {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  try {
    await connectToDatabase();
    const doc = await Trip.findById(id).lean();
    if (!doc) return null;

    // Serialize into a plain TripPlan object safe for Client Components
    const plain: TripPlan = {
      title: doc.title,
      destination: doc.destination,
      days: doc.days,
      budget: doc.budget,
      summary: doc.summary,
      itinerary: doc.itinerary.map((day) => ({
        day: day.day,
        theme: day.theme,
        activities: day.activities.map((activity) => ({
          name: activity.name,
          description: activity.description,
          time: activity.time,
          estimatedCost: activity.estimatedCost,
          type: activity.type,
          lat: activity.lat,
          lng: activity.lng,
          ...(activity.imageUrl ? { imageUrl: activity.imageUrl } : {}),
        })),
      })),
      ...(doc.heroImage ? { heroImage: doc.heroImage } : {}),
      ...(doc.heroCredit ? { heroCredit: doc.heroCredit } : {}),
      ...(doc.heroCreditUrl ? { heroCreditUrl: doc.heroCreditUrl } : {}),
    };

    return plain;
  } catch (error) {
    console.error("Failed to load shared trip:", error);
    return null;
  }
});

export async function generateMetadata({
  params,
}: SharePageProps): Promise<Metadata> {
  const { id } = await params;
  const trip = await loadSharedTrip(id);

  if (!trip) {
    return {
      title: "Trip Not Found — WanderAI",
      description: "This shared itinerary could not be found.",
    };
  }

  const title = `${trip.title} — ${trip.days}-Day ${trip.destination} Itinerary | WanderAI`;
  const description = trip.summary;
  const images = trip.heroImage
    ? [
        {
          url: trip.heroImage,
          width: 1200,
          height: 630,
          alt: `${trip.destination} travel itinerary`,
        },
      ]
    : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "WanderAI",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: trip.heroImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(trip.heroImage ? { images: [trip.heroImage] } : {}),
    },
  };
}

function SharedTripSkeleton() {
  return (
    <div className="min-h-screen bg-[#070b14] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <div className="h-16 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
            <div className="h-12 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
            <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
          </div>
          <div className="lg:col-span-7">
            <div className="h-[460px] animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 lg:h-[calc(100vh-6.5rem)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

async function SharedTripLoader({ params }: SharePageProps) {
  const { id } = await params;
  const trip = await loadSharedTrip(id);

  if (!trip) {
    notFound();
  }

  return <SharedTripView trip={trip} />;
}

export default function ShareTripPage({ params }: SharePageProps) {
  return (
    <Suspense fallback={<SharedTripSkeleton />}>
      <SharedTripLoader params={params} />
    </Suspense>
  );
}
