import mongoose, { Schema, type Model } from "mongoose";
import type {
  Activity,
  ChatMessage,
  DayPlan,
  TripPlan,
} from "@/types/travel";

export interface TripDocument extends TripPlan {
  chatHistory: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySchema = new Schema<Activity>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    estimatedCost: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["attraction", "restaurant", "hotel", "activity"],
      required: true,
    },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    imageUrl: { type: String, trim: true },
  },
  { _id: false },
);

const DayPlanSchema = new Schema<DayPlan>(
  {
    day: { type: Number, required: true },
    theme: { type: String, required: true, trim: true },
    activities: { type: [ActivitySchema], required: true, default: [] },
  },
  { _id: false },
);

const ChatMessageSchema = new Schema<ChatMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const TripSchema = new Schema<TripDocument>(
  {
    title: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    days: { type: Number, required: true, min: 1 },
    budget: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    itinerary: { type: [DayPlanSchema], required: true, default: [] },
    chatHistory: { type: [ChatMessageSchema], default: [] },
    heroImage: { type: String, trim: true },
    heroCredit: { type: String, trim: true },
    heroCreditUrl: { type: String, trim: true },
  },
  { timestamps: true },
);

const Trip: Model<TripDocument> =
  (mongoose.models.Trip as Model<TripDocument> | undefined) ||
  mongoose.model<TripDocument>("Trip", TripSchema);

export default Trip;
