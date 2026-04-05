import { DollarSign, Hotel, Utensils, Activity, Car, Plane } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { CostBreakdown as ICost } from "@/types/trip";

interface Props {
  costBreakdown: ICost;
  numTravelers: number;
  flightCost?: number;
}

export default function CostBreakdown({ costBreakdown: cb, numTravelers, flightCost = 0 }: Props) {
  const combosWithFlights = {
    centralMid: cb.combos.centralMid + flightCost,
    centralLuxury: cb.combos.centralLuxury + flightCost,
    budgetMid: cb.combos.budgetMid + flightCost,
    budgetLuxury: cb.combos.budgetLuxury + flightCost,
  };
  const perPersonWithFlights = {
    centralMid: Math.round(combosWithFlights.centralMid / numTravelers),
    centralLuxury: Math.round(combosWithFlights.centralLuxury / numTravelers),
    budgetMid: Math.round(combosWithFlights.budgetMid / numTravelers),
    budgetLuxury: Math.round(combosWithFlights.budgetLuxury / numTravelers),
  };

  const cheapestCombo = Math.min(...Object.values(combosWithFlights));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-primary" />
          פירוט עלויות
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Line items */}
        <div className="space-y-3">
          {flightCost > 0 && (
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm">
                <Plane className="h-4 w-4 text-blue-400" />
                <span>טיסות ({numTravelers} נוסעים)</span>
              </div>
              <span className="font-semibold">{formatCurrency(flightCost)}</span>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Hotel className="h-4 w-4 text-purple-400" />
              <span>לינה</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mr-6">
              {[cb.accommodationCentral, cb.accommodationBudget].map((acc) => (
                <div key={acc.type} className="bg-muted/30 rounded p-2 text-xs">
                  <div className="font-medium mb-1">{acc.label}</div>
                  <div>{formatCurrency(acc.pricePerNight)}/לילה × {acc.numRooms} חדר</div>
                  <div className="text-primary font-semibold mt-1">סה&quot;כ: {formatCurrency(acc.totalCost)}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
              <Utensils className="h-4 w-4 text-orange-400" />
              <span>אוכל (לכל הקבוצה)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mr-6">
              <div className="bg-muted/30 rounded p-2 text-xs">
                <div className="font-medium mb-1">ביינוני</div>
                <div className="text-primary font-semibold">{formatCurrency(cb.foodMidRange)}</div>
              </div>
              <div className="bg-muted/30 rounded p-2 text-xs">
                <div className="font-medium mb-1">יוקרתי</div>
                <div className="text-primary font-semibold">{formatCurrency(cb.foodLuxury)}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm">
              <Activity className="h-4 w-4 text-green-400" />
              <span>פעילויות (לכל הקבוצה)</span>
            </div>
            <span className="font-semibold">{formatCurrency(cb.activities)}</span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm">
              <Car className="h-4 w-4 text-cyan-400" />
              <span>תחבורה מקומית (לכל הקבוצה)</span>
            </div>
            <span className="font-semibold">{formatCurrency(cb.transport)}</span>
          </div>
        </div>

        <hr className="border-border" />

        {/* 4 combo totals */}
        <div>
          <h4 className="font-semibold mb-3 text-sm">סיכום לפי תרחישים ({numTravelers} נוסעים)</h4>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { key: "budgetMid", label: "חסכוני + ביינוני" },
                { key: "budgetLuxury", label: "חסכוני + יוקרתי" },
                { key: "centralMid", label: "מרכזי + ביינוני" },
                { key: "centralLuxury", label: "מרכזי + יוקרתי" },
              ] as { key: keyof typeof combosWithFlights; label: string }[]
            ).map(({ key, label }) => {
              const total = combosWithFlights[key];
              const perPerson = perPersonWithFlights[key];
              const isCheapest = total === cheapestCombo;

              return (
                <div
                  key={key}
                  className={`rounded-lg p-3 text-sm border ${
                    isCheapest
                      ? "border-green-500 bg-green-500/10"
                      : "border-border bg-muted/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-xs">{label}</span>
                    {isCheapest && <Badge variant="success" className="text-xs">הכי זול</Badge>}
                  </div>
                  <div className="text-lg font-bold text-primary">{formatCurrency(total)}</div>
                  <div className="text-xs text-muted-foreground">{formatCurrency(perPerson)} לאדם</div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
