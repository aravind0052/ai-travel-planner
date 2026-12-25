import { GoogleGenAI, type Content } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { ChatMessage, CurrencyCode, TripPlan } from "@/types/travel";

const MAX_HISTORY_MESSAGES = 20;

const chatMessageSchema: z.ZodType<ChatMessage> = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1),
});

const activitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  time: z.string().min(1),
  estimatedCost: z.string().min(1),
  type: z.enum(["attraction", "restaurant", "hotel", "activity"]),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  imageUrl: z.string().optional(),
});

const dayPlanSchema = z.object({
  day: z.number().int().positive(),
  theme: z.string().min(1),
  activities: z.array(activitySchema).min(1),
});

const tripPlanSchema: z.ZodType<TripPlan> = z.object({
  title: z.string().min(1),
  destination: z.string().min(1),
  days: z.number().int().positive(),
  budget: z.string().min(1),
  summary: z.string().min(1),
  itinerary: z.array(dayPlanSchema).min(1),
  heroImage: z.string().optional(),
  heroCredit: z.string().optional(),
  heroCreditUrl: z.string().optional(),
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message is required."),
  history: z.array(chatMessageSchema).optional().default([]),
  trip: tripPlanSchema.nullable().optional().default(null),
  currency: z.enum(["INR", "USD"]).optional().default("INR"),
});

function buildSystemInstruction(
  trip: TripPlan | null,
  currency: CurrencyCode,
): string {
  const currencyRule =
    currency === "INR"
      ? "Quote all prices, meal swaps, and budget estimates in Indian Rupees (INR) using the ₹ symbol (e.g., ₹800, ₹2,500)."
      : "Quote all prices, meal swaps, and budget estimates in US Dollars (USD) using the $ symbol (e.g., $15, $45).";

  const baseInstruction = `You are a helpful, concise AI Travel Assistant. Give clear, practical, and friendly advice without unnecessary filler. ${currencyRule}`;

  if (!trip) {
    return `${baseInstruction} No specific trip itinerary is loaded yet, so answer general travel questions accurately and offer to tailor advice once the user generates a trip plan.`;
  }

  return `${baseInstruction}

The user currently has the following trip itinerary loaded. Use it as your primary context when answering questions about their schedule, budget, estimated costs, timings, routes, neighborhoods, nearby food, logistics, and local tips:

${JSON.stringify(trip, null, 2)}

When referencing stops or days from the itinerary, be specific about day numbers, place names, times, and estimated costs. Keep replies scannable and concise.`;
}

function buildContents(history: ChatMessage[], message: string): Content[] {
  const recent = history.slice(-MAX_HISTORY_MESSAGES);
  const firstUserIndex = recent.findIndex((msg) => msg.role === "user");
  const trimmed = firstUserIndex >= 0 ? recent.slice(firstUserIndex) : [];

  const contents: Content[] = trimmed.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  contents.push({
    role: "user",
    parts: [{ text: message }],
  });

  // Guard: guarantee the final item always has role "user"
  if (contents[contents.length - 1]?.role !== "user") {
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });
  }

  return contents;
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

  const requestResult = chatRequestSchema.safeParse(body);
  if (!requestResult.success) {
    return NextResponse.json(
      {
        error: "Invalid request parameters.",
        details: requestResult.error.issues,
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing GEMINI_API_KEY configuration." },
      { status: 500 },
    );
  }

  const { message, history, trip, currency } = requestResult.data;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: buildContents(history, message),
      config: {
        systemInstruction: buildSystemInstruction(trip, currency),
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "Gemini returned an empty reply." },
        { status: 500 },
      );
    }

    return NextResponse.json({ reply }, { status: 200 });
  } catch (error) {
    console.error("Error in travel chat:", error);
    const messageText =
      error instanceof Error
        ? error.message
        : "An unexpected error occurred while generating a reply.";
    return NextResponse.json({ error: messageText }, { status: 500 });
  }
}
