import { NextRequest, NextResponse } from "next/server";
import { getFlights } from "@/lib/serpapi";
import { cityToIata, DEFAULT_ORIGIN } from "@/lib/iata-map";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      destination,
      numTravelers = 2,
      tripDays = 7,
      mode = "exact",
      outboundDate,
      flexibleMonth,
    } = body;

    if (!destination) {
      return NextResponse.json({ error: "חסר יעד" }, { status: 400 });
    }

    const destinationCode = cityToIata(destination);
    const origin = DEFAULT_ORIGIN;

    const results = await getFlights({
      origin,
      destination: destinationCode,
      numTravelers,
      tripDays,
      mode,
      outboundDate,
      flexibleMonth,
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Flights error:", error);
    return NextResponse.json(
      { error: "שגיאה בחיפוש טיסות. נסה שוב." },
      { status: 500 }
    );
  }
}
