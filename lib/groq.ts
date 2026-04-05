import Groq from "groq-sdk";
import type { TripFormData, GeneratedTrip } from "@/types/trip";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const GROQ_MODEL = "llama-3.1-8b-instant";

const INTEREST_LABELS: Record<string, string> = {
  attractions: "אטרקציות ואתרים",
  nightlife: "חיי לילה ובארים",
  food: "אוכל ומסעדות",
  nature: "טבע וטיולים",
  shopping: "קניות",
  culture: "תרבות ומוזיאונים",
  beach: "חוף וים",
  adventure: "אקסטרים והרפתקאות",
};

const TRAVELER_LABELS: Record<string, string> = {
  solo: "יחיד",
  couple: "זוג",
  family: "משפחה עם ילדים",
  friends: "קבוצת חברים",
};

export function buildTripPrompt(form: TripFormData): string {
  const interestsList = form.interests.map((i) => INTEREST_LABELS[i]).join(", ");
  const travelerLabel = TRAVELER_LABELS[form.travelerType];
  const dateInfo = form.flexibleDates
    ? `תאריכים גמישים בחודש ${form.flexibleMonth}`
    : `${form.startDate} עד ${form.endDate}`;

  return `תכנן טיול ל${form.destination}, ${form.days} ימים, ${form.numTravelers} נוסעים (${travelerLabel}, ${form.ageRange}), תחומי עניין: ${interestsList}, תקציב ₪${form.budget}.

החזר JSON בלבד (ללא טקסט נוסף):
{
  "summary": {
    "totalAttractions": 0,
    "topHighlights": ["","","","",""],
    "topRestaurants": ["","",""],
    "activitiesByCategory": {"כללי": []},
    "costRange": {"min": 0, "max": 0}
  },
  "itinerary": [
    {
      "dayNumber": 1, "title": "",
      "morning": [{"time":"morning","name":"","description":"","cost":0,"duration":""}],
      "afternoon": [{"time":"afternoon","name":"","description":"","cost":0,"duration":""}],
      "evening": [{"time":"evening","name":"","description":"","cost":0,"duration":""}],
      "breakfast": {"name":"","description":"","priceMidRange":0,"priceLuxury":0},
      "lunch": {"name":"","description":"","priceMidRange":0,"priceLuxury":0},
      "dinner": {"name":"","description":"","priceMidRange":0,"priceLuxury":0}
    }
  ],
  "attractions": [{"name":"","description":"","cost":0,"timeNeeded":"","lat":0,"lng":0}],
  "costBreakdown": {
    "flights": 0,
    "accommodationCentral": {"type":"central","label":"מלון מרכזי","pricePerNight":0,"numRooms":1,"totalCost":0},
    "accommodationBudget": {"type":"budget","label":"מלון חסכוני","pricePerNight":0,"numRooms":1,"totalCost":0},
    "foodMidRange": 0, "foodLuxury": 0, "activities": 0, "transport": 0,
    "combos": {"centralMid":0,"centralLuxury":0,"budgetMid":0,"budgetLuxury":0},
    "perPersonCombos": {"centralMid":0,"centralLuxury":0,"budgetMid":0,"budgetLuxury":0}
  },
  "localTips": [{"category":"","tip":""}]
}

כללים: עברית בלבד, מחירים ב-₪, ${form.days} ימים במסלול, קואורדינטות אמיתיות ל-lat/lng, התאם לתחומי עניין ולסוג הנוסע.`;
}

export { groq };
export type { GeneratedTrip };
