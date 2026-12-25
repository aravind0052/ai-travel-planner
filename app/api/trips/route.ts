import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import Trip from "@/models/Trip";

const activitySchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().min(1),
  time: z.string().trim().min(1),
  estimatedCost: z.string().trim().min(1),
  type: z.enum(["attraction", "restaurant", "hotel", "activity"]),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  imageUrl: z.string().trim().min(1).optional(),
});

const dayPlanSchema = z.object({
  day: z.number().int().positive(),
  theme: z.string().trim().min(1),
  activities: z.array(activitySchema).min(1),
});

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1),
});

const createTripSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  destination: z.string().trim().min(1, "Destination is required."),
  days: z.number().int().positive("Days must be a positive integer."),
  budget: z.string().trim().min(1, "Budget is required."),
  summary: z.string().trim().min(1, "Summary is required."),
  itinerary: z.array(dayPlanSchema).min(1, "Itinerary must contain at least one day."),
  chatHistory: z.array(chatMessageSchema).optional().default([]),
  heroImage: z.string().trim().min(1).optional(),
  heroCredit: z.string().trim().min(1).optional(),
  heroCreditUrl: z.string().trim().min(1).optional(),
});

export async function GET() {
  try {
    await connectToDatabase();
    const trips = await Trip.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(trips, { status: 200 });
  } catch (error) {
    console.error("Error fetching trips:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch saved trips.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 },
    );
  }

  const parsed = createTripSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid trip data.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const createdTrip = await Trip.create(parsed.data);
    return NextResponse.json(createdTrip, { status: 201 });
  } catch (error) {
    console.error("Error saving trip:", error);
    const message =
      error instanceof Error ? error.message : "Failed to save trip.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
