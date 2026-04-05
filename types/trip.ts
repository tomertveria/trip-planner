export type TravelerType = "solo" | "couple" | "family" | "friends";
export type AgeRange = "18-25" | "25-35" | "35-50" | "50+" | "mixed";

export type Interest =
  | "attractions"
  | "nightlife"
  | "food"
  | "nature"
  | "shopping"
  | "culture"
  | "beach"
  | "adventure";

export interface TripFormData {
  destination: string;
  budget: number;
  days: number;
  startDate: string;
  endDate: string;
  flexibleDates: boolean;
  flexibleMonth: string; // e.g. "2026-08"
  numTravelers: number;
  travelerType: TravelerType;
  ageRange: AgeRange;
  interests: Interest[];
}

export interface ItineraryActivity {
  time: "morning" | "afternoon" | "evening";
  name: string;
  description: string;
  cost?: number;
  duration?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  morning: ItineraryActivity[];
  afternoon: ItineraryActivity[];
  evening: ItineraryActivity[];
  breakfast?: FoodRecommendation;
  lunch?: FoodRecommendation;
  dinner?: FoodRecommendation;
}

export interface FoodRecommendation {
  name: string;
  description: string;
  priceMidRange: number;
  priceLuxury: number;
  tags?: string[];
}

export interface Attraction {
  name: string;
  description: string;
  cost: number;
  timeNeeded: string;
  lat?: number;
  lng?: number;
}

export interface AccommodationOption {
  type: "central" | "budget";
  label: string;
  pricePerNight: number;
  numRooms: number;
  totalCost: number;
}

export interface CostBreakdown {
  flights: number; // total for all travelers
  accommodationCentral: AccommodationOption;
  accommodationBudget: AccommodationOption;
  foodMidRange: number; // total for all travelers x days
  foodLuxury: number;
  activities: number; // total for all travelers x days
  transport: number; // total for all travelers x days
  combos: {
    centralMid: number;
    centralLuxury: number;
    budgetMid: number;
    budgetLuxury: number;
  };
  perPersonCombos: {
    centralMid: number;
    centralLuxury: number;
    budgetMid: number;
    budgetLuxury: number;
  };
}

export interface TripSummary {
  totalAttractions: number;
  topHighlights: string[];
  topRestaurants: string[];
  activitiesByCategory: Record<string, string[]>;
  costRange: { min: number; max: number };
}

export interface LocalTip {
  category: string;
  tip: string;
}

export interface GeneratedTrip {
  destination: string;
  days: number;
  numTravelers: number;
  travelerType: TravelerType;
  interests: Interest[];
  summary: TripSummary;
  itinerary: ItineraryDay[];
  attractions: Attraction[];
  costBreakdown: CostBreakdown;
  localTips: LocalTip[];
}

export interface SavedTrip {
  id: string;
  userId?: string;
  destination: string;
  days: number;
  startDate: string;
  endDate: string;
  budget: number;
  numTravelers: number;
  isPublic: boolean;
  createdAt: string;
  tripData: GeneratedTrip;
}
