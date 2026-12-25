import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { TripPlan } from "@/types/travel";

const generateRequestSchema = z.object({
  destination: z.string().trim().min(1, "Destination is required."),
  days: z.coerce
    .number()
    .int("Days must be a whole number.")
    .min(1, "Days must be at least 1.")
    .max(14, "Days cannot exceed 14."),
  budget: z.string().trim().min(1, "Budget is required."),
  interests: z
    .union([
      z.string().trim(),
      z
        .array(z.string().trim().min(1))
        .transform((items) => items.join(", ")),
    ])
    .optional()
    .default(""),
  currency: z.enum(["INR", "USD"]).optional().default("INR"),
});

const activitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  time: z.string().min(1),
  estimatedCost: z.string().min(1),
  type: z.enum(["attraction", "restaurant", "hotel", "activity"]),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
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
});

const tripPlanResponseSchema: Schema = {
  type: Type.OBJECT,
  required: ["title", "destination", "days", "budget", "summary", "itinerary"],
  properties: {
    title: { type: Type.STRING },
    destination: { type: Type.STRING },
    days: { type: Type.INTEGER },
    budget: { type: Type.STRING },
    summary: { type: Type.STRING },
    itinerary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["day", "theme", "activities"],
        properties: {
          day: { type: Type.INTEGER },
          theme: { type: Type.STRING },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: [
                "name",
                "description",
                "time",
                "estimatedCost",
                "type",
                "lat",
                "lng",
              ],
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                time: { type: Type.STRING },
                estimatedCost: { type: Type.STRING },
                type: {
                  type: Type.STRING,
                  enum: ["attraction", "restaurant", "hotel", "activity"],
                },
                lat: { type: Type.NUMBER },
                lng: { type: Type.NUMBER },
              },
            },
          },
        },
      },
    },
  },
};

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

  const requestResult = generateRequestSchema.safeParse(body);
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

  const { destination, days, budget, interests, currency } = requestResult.data;
  const interestsLine = interests
    ? interests
    : "general sightseeing, local culture, and food";

  const currencyInstructions =
    currency === "INR"
      ? `Display ALL monetary values, budget references in the summary, and every activity's estimatedCost in Indian Rupees (INR) using the ₹ symbol with realistic pricing (e.g., "Free", "₹500", "₹800 per person", "₹2,500", "₹5,500/night"). Convert international destination costs realistically into INR.`
      : `Display ALL monetary values, budget references in the summary, and every activity's estimatedCost in US Dollars (USD) using the $ symbol with realistic pricing (e.g., "Free", "$15", "$45 per person", "$140/night").`;

  const prompt = `You are an expert travel planner. Create a complete, realistic, well-paced ${days}-day travel itinerary for ${destination}.

Trip preferences:
- Destination: ${destination}
- Duration: ${days} ${days === 1 ? "day" : "days"}
- Budget: ${budget}
- Preferred Currency: ${currency}
- Interests: ${interestsLine}

Requirements:
1. Return a valid JSON object matching the exact TripPlan schema:
   - title: catchy, concise trip title (string)
   - destination: canonical destination name (string)
   - days: ${days} (integer)
   - budget: "${budget}" (string)
   - summary: concise 2-3 sentence overview of the trip (string), using ${currency === "INR" ? "₹ (INR)" : "$ (USD)"} if mentioning costs
   - itinerary: array of exactly ${days} DayPlan objects numbered 1 to ${days}
2. Each DayPlan must have:
   - day: integer (1 to ${days})
   - theme: short theme for the day (string)
   - activities: 4 to 6 real, well-sequenced items covering morning through evening (include attractions, real restaurants/cafes, activities, and a recommended hotel check-in or stay on Day 1)
3. Each Activity must have:
   - name: exact real-world name of the place or venue
   - description: helpful 1-2 sentence description with a practical tip
   - time: formatted 12-hour time such as "09:00 AM", "12:30 PM", or "07:00 PM"
   - estimatedCost: ${currencyInstructions}
   - type: strictly one of "attraction", "restaurant", "hotel", or "activity"
   - lat: accurate real-world decimal latitude (WGS84, between -90 and 90) for this exact place
   - lng: accurate real-world decimal longitude (WGS84, between -180 and 180) for this exact place
4. Every single activity MUST have accurate, distinct real-world lat and lng coordinates located in or near ${destination} so it can be pinned precisely on a Leaflet OpenStreetMap map. Never use placeholder coordinates like (0, 0).`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: tripPlanResponseSchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 500 },
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse JSON response from Gemini." },
        { status: 500 },
      );
    }

    const tripResult = tripPlanSchema.safeParse(parsedJson);
    if (!tripResult.success) {
      return NextResponse.json(
        {
          error: "Generated itinerary did not match the expected schema.",
          details: tripResult.error.issues,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ trip: tripResult.data }, { status: 200 });
  } catch (error) {
    console.error("Error generating itinerary:", error);
    const message =
      error instanceof Error
        ? error.message
        : "An unexpected error occurred while generating the itinerary.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
