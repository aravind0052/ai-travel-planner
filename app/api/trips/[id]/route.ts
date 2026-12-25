import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import Trip from "@/models/Trip";

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1),
});

const patchTripSchema = z.object({
  chatHistory: z.array(chatMessageSchema),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

function isValidId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Invalid trip ID." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const trip = await Trip.findById(id).lean();
    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }
    return NextResponse.json(trip, { status: 200 });
  } catch (error) {
    console.error("Error fetching trip:", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch trip.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Invalid trip ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body." },
      { status: 400 },
    );
  }

  const parsed = patchTripSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid chatHistory payload.",
        details: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const updatedTrip = await Trip.findByIdAndUpdate(
      id,
      { $set: { chatHistory: parsed.data.chatHistory } },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!updatedTrip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    return NextResponse.json(updatedTrip, { status: 200 });
  } catch (error) {
    console.error("Error updating trip chatHistory:", error);
    const message =
      error instanceof Error ? error.message : "Failed to update trip.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Invalid trip ID." }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const deletedTrip = await Trip.findByIdAndDelete(id).lean();
    if (!deletedTrip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("Error deleting trip:", error);
    const message =
      error instanceof Error ? error.message : "Failed to delete trip.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
