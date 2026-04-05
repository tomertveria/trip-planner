"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Map, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TripSummaryCard from "@/components/TripSummaryCard";
import ItineraryDayCard from "@/components/ItineraryDay";
import CostBreakdown from "@/components/CostBreakdown";
import FlightResults from "@/components/FlightResults";
import SaveTripButton from "@/components/SaveTripButton";
import type { GeneratedTrip, TripFormData } from "@/types/trip";
import type { FlightsResponse } from "@/types/flights";

// Dynamically import the map (client-only, Leaflet requires window)
const TripMap = dynamic(() => import("@/components/TripMap"), { ssr: false });

interface Props {
  trip: GeneratedTrip;
  formData: TripFormData;
  onReset: () => void;
}

export default function TripResults({ trip, formData, onReset }: Props) {
  const [flights, setFlights] = useState<FlightsResponse | null>(null);
  const [flightsLoading, setFlightsLoading] = useState(true);
  const [flightsError, setFlightsError] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    const fetchFlights = async () => {
      setFlightsLoading(true);
      setFlightsError(null);
      try {
        const res = await fetch("/api/flights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: formData.destination,
            numTravelers: formData.numTravelers,
            tripDays: formData.days,
            mode: formData.flexibleDates ? "flexible" : "exact",
            outboundDate: formData.flexibleDates ? undefined : formData.startDate,
            flexibleMonth: formData.flexibleDates ? formData.flexibleMonth : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "שגיאה בחיפוש טיסות");
        setFlights(data);
      } catch (err) {
        setFlightsError(err instanceof Error ? err.message : "שגיאה בחיפוש טיסות");
      } finally {
        setFlightsLoading(false);
      }
    };
    fetchFlights();
  }, [formData]);

  const cheapestFlight = flights?.exactResults?.[0]?.totalPrice
    ?? flights?.weekSummaries?.filter((w) => w.isCheapest)?.[0]?.averageTotalPrice
    ?? 0;

  return (
    <div className="space-y-6">
      {/* Back button + save */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onReset} className="flex items-center gap-2">
          <ArrowRight className="h-4 w-4" />
          תכנן טיול חדש
        </Button>
        <SaveTripButton trip={trip} formData={formData} />
      </div>

      {/* Summary */}
      <TripSummaryCard trip={trip} />

      {/* Flights */}
      <FlightResults data={flights} loading={flightsLoading} error={flightsError} />

      {/* Itinerary */}
      <div>
        <h2 className="text-xl font-bold mb-4">המסלול היומי</h2>
        <div className="space-y-4">
          {trip.itinerary.map((day) => (
            <ItineraryDayCard key={day.dayNumber} day={day} />
          ))}
        </div>
      </div>

      {/* Map */}
      {trip.attractions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" />
                מפת האטרקציות
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMap((v) => !v)}
                className="text-xs"
              >
                {showMap ? "הסתר מפה" : "הצג מפה"}
              </Button>
            </CardTitle>
          </CardHeader>
          {showMap && (
            <CardContent>
              <TripMap attractions={trip.attractions} destination={formData.destination} />
            </CardContent>
          )}
        </Card>
      )}

      {/* Cost breakdown */}
      <CostBreakdown
        costBreakdown={trip.costBreakdown}
        numTravelers={formData.numTravelers}
        flightCost={cheapestFlight}
      />

      {/* Local tips */}
      {trip.localTips.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              טיפים מקומיים
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {trip.localTips.map((tip, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-muted-foreground shrink-0 font-medium text-sm">{tip.category}:</span>
                  <span className="text-sm">{tip.tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Bottom save */}
      <div className="pb-4">
        <SaveTripButton trip={trip} formData={formData} />
      </div>
    </div>
  );
}
