import type { FlightResult, WeekSummary, FlightsResponse } from "@/types/flights";

const SERPAPI_ENDPOINT = "https://serpapi.com/search.json";

interface SerpFlightLeg {
  departure_airport?: { name?: string; id?: string; time?: string };
  arrival_airport?: { name?: string; id?: string; time?: string };
  duration?: number;
  airline?: string;
  airline_logo?: string;
  flight_number?: string;
}

interface SerpFlightOption {
  price?: number;
  airline_logo?: string;
  total_duration?: number;
  flights?: SerpFlightLeg[];
  layovers?: unknown[];
  booking_token?: string;
}

async function searchFlights(params: {
  origin: string;
  destination: string;
  outboundDate: string;
  returnDate: string;
  currency?: string;
  adults?: number;
}): Promise<FlightResult[]> {
  const url = new URL(SERPAPI_ENDPOINT);
  url.searchParams.set("engine", "google_flights");
  url.searchParams.set("departure_id", params.origin);
  url.searchParams.set("arrival_id", params.destination);
  url.searchParams.set("outbound_date", params.outboundDate);
  url.searchParams.set("return_date", params.returnDate);
  url.searchParams.set("currency", params.currency ?? "ILS");
  url.searchParams.set("hl", "iw");
  url.searchParams.set("adults", String(params.adults ?? 1));
  url.searchParams.set("api_key", process.env.SERPAPI_KEY!);

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) return [];

  const data = await res.json();
  const bestFlights: SerpFlightOption[] = data.best_flights ?? data.other_flights ?? [];

  return bestFlights.slice(0, 5).map((f: SerpFlightOption) => {
    const firstLeg = f.flights?.[0];
    const lastLeg = f.flights?.[f.flights.length - 1] ?? firstLeg;
    const totalMinutes = f.total_duration ?? firstLeg?.duration ?? 0;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    return {
      airline: firstLeg?.airline ?? "לא ידוע",
      airlineLogo: f.airline_logo ?? firstLeg?.airline_logo,
      departureTime: firstLeg?.departure_airport?.time ?? "",
      arrivalTime: lastLeg?.arrival_airport?.time ?? "",
      duration: totalMinutes > 0 ? `${hours}:${String(mins).padStart(2, "0")}` : "",
      stops: Math.max(0, (f.flights?.length ?? 1) - 1),
      stopDetails: f.layovers ? String(f.layovers.length) : undefined,
      pricePerPerson: f.price ?? 0,
      totalPrice: (f.price ?? 0) * (params.adults ?? 1),
      outboundDate: params.outboundDate,
      returnDate: params.returnDate,
      bookingUrl: `https://www.google.com/flights#flt=${params.origin}.${params.destination}.${params.outboundDate}*${params.destination}.${params.origin}.${params.returnDate}`,
    };
  });
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function getWeeksInMonth(yearMonth: string): { start: string; end: string; label: string }[] {
  const [year, month] = yearMonth.split("-").map(Number);
  const hebrewMonths = [
    "", "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
    "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
  ];
  const monthName = hebrewMonths[month];
  const daysInMonth = new Date(year, month, 0).getDate();

  return [
    { start: `${yearMonth}-01`, end: `${yearMonth}-07`, label: `שבוע 1 (1-7 ${monthName})` },
    { start: `${yearMonth}-08`, end: `${yearMonth}-14`, label: `שבוע 2 (8-14 ${monthName})` },
    { start: `${yearMonth}-15`, end: `${yearMonth}-21`, label: `שבוע 3 (15-21 ${monthName})` },
    { start: `${yearMonth}-22`, end: `${yearMonth}-${daysInMonth}`, label: `שבוע 4 (22-${daysInMonth} ${monthName})` },
  ];
}

export async function getFlights(params: {
  origin: string;
  destination: string;
  numTravelers: number;
  tripDays: number;
  mode: "exact" | "flexible";
  outboundDate?: string;
  flexibleMonth?: string;
}): Promise<FlightsResponse> {
  const { origin, destination, numTravelers, tripDays, mode } = params;

  if (mode === "exact" && params.outboundDate) {
    const returnDate = addDays(params.outboundDate, tripDays);

    // Main search + ±3 days
    const [main, minus3, plus3] = await Promise.all([
      searchFlights({ origin, destination, outboundDate: params.outboundDate, returnDate, adults: numTravelers }),
      searchFlights({ origin, destination, outboundDate: addDays(params.outboundDate, -3), returnDate: addDays(returnDate, -3), adults: numTravelers }),
      searchFlights({ origin, destination, outboundDate: addDays(params.outboundDate, 3), returnDate: addDays(returnDate, 3), adults: numTravelers }),
    ]);

    const nearby = [...minus3, ...plus3].map((f) => ({ ...f, isCheapestNearby: true }));

    return { mode: "exact", origin, destination, numTravelers, exactResults: main, nearbyResults: nearby };
  }

  if (mode === "flexible" && params.flexibleMonth) {
    const weeks = getWeeksInMonth(params.flexibleMonth);
    const weekResults = await Promise.all(
      weeks.map(async (week, i) => {
        const returnDate = addDays(week.start, tripDays);
        const flights = await searchFlights({
          origin,
          destination,
          outboundDate: week.start,
          returnDate,
          adults: numTravelers,
        });

        const avgPP = flights.length
          ? Math.round(flights.reduce((s, f) => s + f.pricePerPerson, 0) / flights.length)
          : 0;
        const avgTotal = avgPP * numTravelers;
        const cheapest = flights.sort((a, b) => a.pricePerPerson - b.pricePerPerson)[0];

        return {
          weekNumber: i + 1,
          label: week.label,
          dateRange: { start: week.start, end: week.end },
          averagePricePerPerson: avgPP,
          averageTotalPrice: avgTotal,
          cheapestOption: cheapest,
          options: flights.slice(0, 3),
          isCheapest: false,
        } as WeekSummary;
      })
    );

    // Mark cheapest week
    const minAvg = Math.min(...weekResults.filter((w) => w.averagePricePerPerson > 0).map((w) => w.averagePricePerPerson));
    weekResults.forEach((w) => {
      w.isCheapest = w.averagePricePerPerson === minAvg && minAvg > 0;
    });

    return { mode: "flexible", origin, destination, numTravelers, weekSummaries: weekResults };
  }

  return { mode, origin, destination, numTravelers };
}
