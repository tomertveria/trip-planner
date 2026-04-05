import { MapPin, Star, Utensils, Tag, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { GeneratedTrip } from "@/types/trip";

const TRAVELER_LABELS: Record<string, string> = {
  solo: "יחיד", couple: "זוג", family: "משפחה", friends: "חברים",
};
const INTEREST_LABELS: Record<string, string> = {
  attractions: "אטרקציות", nightlife: "חיי לילה", food: "אוכל", nature: "טבע",
  shopping: "קניות", culture: "תרבות", beach: "חוף", adventure: "הרפתקאות",
};

interface Props {
  trip: GeneratedTrip;
}

export default function TripSummaryCard({ trip }: Props) {
  const { summary, destination, days, numTravelers, travelerType, interests } = trip;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <span className="text-xl">טיול ל{destination}</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-normal text-muted-foreground">
            <Users className="h-4 w-4" />
            {numTravelers} {TRAVELER_LABELS[travelerType]} · {days} ימים
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Cost range */}
        <div className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Tag className="h-5 w-5" />
          <span>
            {formatCurrency(summary.costRange.min)} – {formatCurrency(summary.costRange.max)}
          </span>
          <span className="text-sm font-normal text-muted-foreground">לכל הקבוצה (ללא טיסות)</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-background rounded-lg p-3">
            <div className="text-2xl font-bold text-primary">{summary.totalAttractions}</div>
            <div className="text-xs text-muted-foreground">אטרקציות</div>
          </div>
          <div className="bg-background rounded-lg p-3">
            <div className="text-2xl font-bold text-primary">{summary.topRestaurants.length}</div>
            <div className="text-xs text-muted-foreground">מסעדות</div>
          </div>
          <div className="bg-background rounded-lg p-3">
            <div className="text-2xl font-bold text-primary">{days}</div>
            <div className="text-xs text-muted-foreground">ימים</div>
          </div>
        </div>

        {/* Top highlights */}
        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500" />
            חייבים לראות
          </h4>
          <ul className="space-y-1">
            {summary.topHighlights.map((h, i) => (
              <li key={i} className="text-sm flex items-center gap-2">
                <span className="text-primary font-bold text-xs">{i + 1}.</span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        {/* Top restaurants */}
        <div>
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
            <Utensils className="h-4 w-4 text-orange-500" />
            מסעדות מומלצות
          </h4>
          <ul className="space-y-1">
            {summary.topRestaurants.map((r, i) => (
              <li key={i} className="text-sm flex items-center gap-2">
                <span className="text-orange-500">•</span>
                {r}
              </li>
            ))}
          </ul>
        </div>

        {/* Interests */}
        <div className="flex flex-wrap gap-2">
          {interests.map((i) => (
            <Badge key={i} variant="secondary">
              {INTEREST_LABELS[i] ?? i}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
