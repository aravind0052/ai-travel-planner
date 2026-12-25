export type ActivityType = "attraction" | "restaurant" | "hotel" | "activity";

export type CurrencyCode = "INR" | "USD";

export interface Activity {
  name: string;
  description: string;
  time: string;
  estimatedCost: string;
  type: ActivityType;
  lat: number;
  lng: number;
  imageUrl?: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  activities: Activity[];
}

export interface TripPlan {
  title: string;
  destination: string;
  days: number;
  budget: string;
  summary: string;
  itinerary: DayPlan[];
  heroImage?: string;
  heroCredit?: string;
  heroCreditUrl?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface SavedTrip extends TripPlan {
  _id: string;
  chatHistory: ChatMessage[];
  createdAt?: string;
  updatedAt?: string;
}
