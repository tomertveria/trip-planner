export interface FlightResult {
  airline: string;
  airlineLogo?: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopDetails?: string;
  pricePerPerson: number; // ₪
  totalPrice: number; // ₪ for all travelers
  bookingUrl?: string;
  outboundDate: string;
  returnDate: string;
  isCheapestNearby?: boolean;
}

export interface WeekSummary {
  weekNumber: number;
  label: string; // e.g. "שבוע 1 (1-7 אוגוסט)"
  dateRange: { start: string; end: string };
  averagePricePerPerson: number;
  averageTotalPrice: number;
  cheapestOption: FlightResult;
  options: FlightResult[];
  isCheapest: boolean;
}

export interface FlightsResponse {
  mode: "exact" | "flexible";
  origin: string;
  destination: string;
  numTravelers: number;
  // exact mode
  exactResults?: FlightResult[];
  nearbyResults?: FlightResult[];
  // flexible mode
  weekSummaries?: WeekSummary[];
}
