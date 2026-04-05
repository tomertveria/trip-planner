import { Sun, Coffee, Moon, Utensils } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { ItineraryDay as IDay, FoodRecommendation } from "@/types/trip";

const TIME_ICONS = {
  morning: <Sun className="h-4 w-4 text-yellow-500" />,
  afternoon: <Coffee className="h-4 w-4 text-orange-500" />,
  evening: <Moon className="h-4 w-4 text-blue-400" />,
};
const TIME_LABELS = { morning: "בוקר", afternoon: "צהריים", evening: "ערב" };

function MealBadge({ meal, label }: { meal?: FoodRecommendation; label: string }) {
  if (!meal) return null;
  return (
    <div className="flex items-start gap-2 py-1">
      <Utensils className="h-3.5 w-3.5 text-orange-400 mt-0.5 shrink-0" />
      <div>
        <span className="text-xs text-muted-foreground ml-1">{label}:</span>
        <span className="text-sm font-medium"> {meal.name}</span>
        {meal.priceMidRange > 0 && (
          <span className="text-xs text-muted-foreground mr-1">
            ({formatCurrency(meal.priceMidRange)}–{formatCurrency(meal.priceLuxury)} לאדם)
          </span>
        )}
      </div>
    </div>
  );
}

interface Props {
  day: IDay;
}

export default function ItineraryDayCard({ day }: Props) {
  const slots = [
    { key: "morning" as const, activities: day.morning },
    { key: "afternoon" as const, activities: day.afternoon },
    { key: "evening" as const, activities: day.evening },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <span>יום {day.dayNumber}</span>
          <span className="font-normal text-muted-foreground text-sm">{day.title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Meals */}
        <div className="bg-muted/30 rounded-lg p-3 space-y-1">
          <MealBadge meal={day.breakfast} label="ארוחת בוקר" />
          <MealBadge meal={day.lunch} label="ארוחת צהריים" />
          <MealBadge meal={day.dinner} label="ארוחת ערב" />
        </div>

        {/* Activities by time slot */}
        {slots.map(({ key, activities }) => (
          <div key={key}>
            <h4 className="flex items-center gap-2 font-medium text-sm mb-2">
              {TIME_ICONS[key]}
              {TIME_LABELS[key]}
            </h4>
            <div className="space-y-2 pr-6">
              {activities.map((act, i) => (
                <div key={i} className="border-r-2 border-primary/30 pr-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{act.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{act.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {act.cost !== undefined && act.cost > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {formatCurrency(act.cost)}
                        </Badge>
                      )}
                      {act.duration && (
                        <span className="text-xs text-muted-foreground">{act.duration}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
