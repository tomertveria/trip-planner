"use client";
import { useState } from "react";
import { Plane, Clock, ChevronDown, ChevronUp, ExternalLink, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import type { FlightsResponse, FlightResult, WeekSummary } from "@/types/flights";

function FlightCard({ flight, numTravelers }: { flight: FlightResult; numTravelers: number }) {
  return (
    <div className="border border-border rounded-lg p-3 space-y-2 hover:border-primary/50 transition-colors">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <Plane className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">{flight.airline}</span>
          {flight.isCheapestNearby && (
            <Badge variant="secondary" className="text-xs">תאריך קרוב זול יותר</Badge>
          )}
        </div>
        <div className="text-left">
          <div className="font-bold text-primary">{formatCurrency(flight.pricePerPerson)}</div>
          <div className="text-xs text-muted-foreground">לאדם</div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-sm">
        <span className="font-medium" dir="ltr">{flight.departureTime}</span>
        <div className="flex-1 flex items-center gap-1">
          <div className="h-px bg-border flex-1" />
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground" dir="ltr">{flight.duration}</span>
          <div className="h-px bg-border flex-1" />
        </div>
        <span className="font-medium" dir="ltr">{flight.arrivalTime}</span>
      </div>

      <div className="flex justify-between items-center">
        <div className="text-xs text-muted-foreground">
          {flight.stops === 0 ? "ישיר" : `${flight.stops} עצירה`} · {flight.outboundDate}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium">
            סה&quot;כ {numTravelers} נוסעים: <span className="text-primary">{formatCurrency(flight.totalPrice)}</span>
          </span>
          {flight.bookingUrl && (
            <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
              <a href={flight.bookingUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function WeekCard({ week, numTravelers }: { week: WeekSummary; numTravelers: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`rounded-lg border p-4 transition-colors ${week.isCheapest ? "border-green-500 bg-green-500/10" : "border-border"}`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-sm">{week.label}</h4>
            {week.isCheapest && (
              <Badge variant="success" className="flex items-center gap-1">
                <Star className="h-3 w-3" />
                הזול ביותר
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            {week.options.length > 0 ? `${week.options.length} ��פשרויות` : "אין טיסות"}
          </div>
        </div>
        <div className="text-left">
          {week.averagePricePerPerson > 0 ? (
            <>
              <div className="font-bold text-lg text-primary">{formatCurrency(week.averagePricePerPerson)}</div>
              <div className="text-xs text-muted-foreground">ממוצע לאדם</div>
              <div className="text-xs font-medium">{formatCurrency(week.averageTotalPrice)} לקבוצה</div>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">אין מידע</span>
          )}
        </div>
      </div>

      {week.options.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 w-full text-xs"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <><ChevronUp className="h-3 w-3 ml-1" />הסתר</>
          ) : (
            <><ChevronDown className="h-3 w-3 ml-1" />הצג {week.options.length} אפשרויות</>
          )}
        </Button>
      )}

      {expanded && (
        <div className="mt-3 space-y-2">
          {week.options.map((f, i) => (
            <FlightCard key={i} flight={f} numTravelers={numTravelers} />
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  data?: FlightsResponse | null;
  loading?: boolean;
  error?: string | null;
}

export default function FlightResults({ data, loading, error }: Props) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane className="h-5 w-5 text-primary" />
            מחפש טיסות...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/30">
        <CardContent className="pt-6 text-center text-muted-foreground">
          <Plane className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const hasResults = (data.exactResults?.length ?? 0) > 0 || (data.weekSummaries?.length ?? 0) > 0;

  if (!hasResults) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          <Plane className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">לא נמצאו טיסות לתאריכים אלו</p>
          <p className="text-xs mt-1">נסה תאריכים אחרים</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plane className="h-5 w-5 text-primary" />
            טיסות TLV → {data.destination}
          </div>
          <Badge variant="secondary">{data.numTravelers} נוסעים</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Exact mode */}
        {data.mode === "exact" && data.exactResults && (
          <>
            <h4 className="text-sm font-medium text-muted-foreground">תאריכים שנבחרו</h4>
            {data.exactResults.map((f, i) => (
              <FlightCard key={i} flight={f} numTravelers={data.numTravelers} />
            ))}
            {data.nearbyResults && data.nearbyResults.length > 0 && (
              <>
                <h4 className="text-sm font-medium text-muted-foreground mt-4">תאריכים קרובים (עשויים להיות זולים יותר)</h4>
                {data.nearbyResults.map((f, i) => (
                  <FlightCard key={i} flight={f} numTravelers={data.numTravelers} />
                ))}
              </>
            )}
          </>
        )}

        {/* Flexible mode */}
        {data.mode === "flexible" && data.weekSummaries && (
          <div className="space-y-3">
            {data.weekSummaries.map((week) => (
              <WeekCard key={week.weekNumber} week={week} numTravelers={data.numTravelers} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
