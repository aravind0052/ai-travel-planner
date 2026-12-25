export interface FeaturedDestination {
  id: string;
  name: string;
  region: string;
  tagline: string;
  query: string;
  days: number;
  budget: string;
  interests: string[];
  category: string;
  imageUrl: string;
  bentoClass: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  subtitle: string;
  suggestedDestination: string;
  days: number;
  budget: string;
  interests: string[];
  imageUrl: string;
}

export const HERO_SHOWCASE_IMAGE =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2200&q=85";

export const FEATURED_DESTINATIONS: FeaturedDestination[] = [
  {
    id: "goa",
    name: "Goa Beaches",
    region: "Western Coast, India",
    tagline: "Golden coves, Portuguese lanes, and unhurried seaside suppers.",
    query: "Goa, India",
    days: 4,
    budget: "Moderate",
    interests: ["Beaches", "Food", "Culture"],
    category: "Coastal Escape",
    imageUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85",
    bentoClass: "md:col-span-7 md:row-span-2 min-h-[360px] md:min-h-[480px]",
  },
  {
    id: "jaipur",
    name: "Jaipur Heritage",
    region: "Rajasthan, India",
    tagline: "Sandstone palaces, bustling bazaars, and royal hilltop forts.",
    query: "Jaipur, Rajasthan, India",
    days: 3,
    budget: "Moderate",
    interests: ["History", "Culture", "Food"],
    category: "Heritage & Cities",
    imageUrl:
      "https://images.unsplash.com/photo-1519998203158-48b796d5cbfe?auto=format&fit=crop&w=1400&q=85",
    bentoClass: "md:col-span-5 min-h-[260px] md:min-h-[230px]",
  },
  {
    id: "ladakh",
    name: "Leh-Ladakh",
    region: "Himalayas, India",
    tagline: "High-altitude passes, cobalt lakes, and cliffside monasteries.",
    query: "Leh, Ladakh, India",
    days: 5,
    budget: "Moderate",
    interests: ["Mountains", "Adventure", "Nature"],
    category: "High Altitude",
    imageUrl:
      "https://images.unsplash.com/photo-1667904785614-5547291cecd0?auto=format&fit=crop&w=1400&q=85",
    bentoClass: "md:col-span-5 min-h-[260px] md:min-h-[230px]",
  },
  {
    id: "kerala",
    name: "Kerala Backwaters",
    region: "Alappuzha, India",
    tagline: "Drifting past emerald palms aboard timber kettuvallam houseboats.",
    query: "Alleppey, Kerala, India",
    days: 4,
    budget: "Luxury",
    interests: ["Nature", "Culture", "Food"],
    category: "Slow Travel",
    imageUrl:
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1400&q=85",
    bentoClass: "md:col-span-4 min-h-[280px]",
  },
  {
    id: "manali",
    name: "Manali Trails",
    region: "Himachal Pradesh, India",
    tagline: "Cedar-scented mountain roads, alpine meadows, and river cafés.",
    query: "Manali, Himachal Pradesh, India",
    days: 4,
    budget: "Budget",
    interests: ["Mountains", "Adventure", "Nature"],
    category: "Alpine Escape",
    imageUrl:
      "https://images.unsplash.com/photo-1648131877984-f39ebc1647f1?auto=format&fit=crop&w=1400&q=85",
    bentoClass: "md:col-span-4 min-h-[280px]",
  },
  {
    id: "hyderabad",
    name: "Hyderabad Cuisine",
    region: "Telangana, India",
    tagline: "Old-city minarets, fragrant dum biryani, and pearl markets.",
    query: "Hyderabad, Telangana, India",
    days: 3,
    budget: "Budget",
    interests: ["Food", "History", "Culture"],
    category: "Food & Culture",
    imageUrl:
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1400&q=85",
    bentoClass: "md:col-span-4 min-h-[280px]",
  },
];

export const EXPERIENCE_CAROUSEL: ExperienceItem[] = [
  {
    id: "coastal-drives",
    title: "Coastal Drives",
    subtitle: "Clifftop curves & ocean horizons",
    suggestedDestination: "Amalfi Coast, Italy",
    days: 4,
    budget: "Luxury",
    interests: ["Beaches", "Nature", "Food"],
    imageUrl:
      "https://images.unsplash.com/photo-1702979115092-b5a97e9896af?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "friends-road-trips",
    title: "Friends Road Trips",
    subtitle: "Open highways & sunset detours",
    suggestedDestination: "Spiti Valley, India",
    days: 5,
    budget: "Budget",
    interests: ["Adventure", "Mountains", "Nature"],
    imageUrl:
      "https://images.unsplash.com/photo-1654641325054-1dfbfcb4d3f7?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "solo-retreats",
    title: "Solo Retreats",
    subtitle: "Quiet mornings above the clouds",
    suggestedDestination: "Rishikesh, India",
    days: 3,
    budget: "Budget",
    interests: ["Nature", "Adventure", "Culture"],
    imageUrl:
      "https://images.unsplash.com/photo-1697222564085-6c3a135d0b46?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "family-escapes",
    title: "Family Escapes",
    subtitle: "Gentle shores & unhurried days",
    suggestedDestination: "Pondicherry, India",
    days: 3,
    budget: "Moderate",
    interests: ["Beaches", "Culture", "Food"],
    imageUrl:
      "https://images.unsplash.com/photo-1668518891186-c07180869132?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "heritage-cities",
    title: "Heritage & Cities",
    subtitle: "Timeless arches & living stories",
    suggestedDestination: "Udaipur, Rajasthan, India",
    days: 3,
    budget: "Moderate",
    interests: ["History", "Art", "Culture"],
    imageUrl:
      "https://images.unsplash.com/photo-1670570586106-c1bc75d94b46?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "mountain-passes",
    title: "Scenic Highways",
    subtitle: "Sweeping valleys & crisp air",
    suggestedDestination: "Queenstown, New Zealand",
    days: 5,
    budget: "Luxury",
    interests: ["Nature", "Adventure", "Mountains"],
    imageUrl:
      "https://images.unsplash.com/photo-1636418566005-3a8159498c04?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "hidden-gems",
    title: "Hidden Gems",
    subtitle: "Mist-draped ridges off the beaten path",
    suggestedDestination: "Coorg, Karnataka, India",
    days: 3,
    budget: "Moderate",
    interests: ["Nature", "Food", "Culture"],
    imageUrl:
      "https://images.unsplash.com/photo-1499336315816-097655dcfbda?auto=format&fit=crop&w=1200&q=85",
  },
];
