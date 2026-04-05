"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plane, Users, Calendar, Heart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { addDays, daysBetween, getNextMonths } from "@/lib/utils";
import type { TripFormData, TravelerType, AgeRange, Interest } from "@/types/trip";
import type { GeneratedTrip } from "@/types/trip";

const INTERESTS: { id: Interest; label: string; emoji: string }[] = [
  { id: "attractions", label: "אטרקציות ואתרים", emoji: "🏛️" },
  { id: "nightlife", label: "חיי לילה", emoji: "🌃" },
  { id: "food", label: "אוכל ומסעדות", emoji: "🍽️" },
  { id: "nature", label: "טבע וטיולים", emoji: "🌿" },
  { id: "shopping", label: "קניות", emoji: "🛍️" },
  { id: "culture", label: "תרבות ומוזיאונים", emoji: "🎭" },
  { id: "beach", label: "חוף וים", emoji: "🏖️" },
  { id: "adventure", label: "אקסטרים והרפתקאות", emoji: "🧗" },
];

interface TripFormProps {
  onTripGenerated: (trip: GeneratedTrip, form: TripFormData) => void;
}

export default function TripForm({ onTripGenerated }: TripFormProps) {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  // Form state — single source of truth: startDate + days → endDate derived
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState(5000);
  const [numTravelers, setNumTravelers] = useState(2);
  const [travelerType, setTravelerType] = useState<TravelerType>("couple");
  const [ageRange, setAgeRange] = useState<AgeRange>("25-35");
  const [interests, setInterests] = useState<Interest[]>(["attractions", "food"]);
  const [days, setDays] = useState(7);
  const [startDate, setStartDate] = useState(addDays(today, 30));
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [flexibleMonth, setFlexibleMonth] = useState(getNextMonths(1)[0].value);
  const [loading, setLoading] = useState(false);

  // endDate is always derived
  const endDate = addDays(startDate, days);

  const handleDaysChange = (value: number[]) => {
    setDays(value[0]);
  };

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    // endDate will auto-update via derivation
  };

  const handleEndDateChange = (value: string) => {
    if (value > startDate) {
      setDays(daysBetween(startDate, value));
    }
  };

  const toggleInterest = (id: Interest) => {
    setInterests((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id);
      if (prev.length >= 4) {
        toast.warning("ניתן לבחור עד 4 תחומי עניין");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSubmit = async () => {
    if (!destination.trim()) {
      toast.error("אנא הזן יעד");
      return;
    }
    if (interests.length === 0) {
      toast.error("אנא בחר לפחות תחום עניין אחד");
      return;
    }

    setLoading(true);

    const formData: TripFormData = {
      destination,
      budget,
      days,
      startDate,
      endDate,
      flexibleDates,
      flexibleMonth,
      numTravelers,
      travelerType,
      ageRange,
      interests,
    };

    try {
      const res = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "שגיאה ביצירת המסלול");
      }

      // Stream the response
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let raw = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += decoder.decode(value, { stream: true });
      }

      const tripData = JSON.parse(raw);
      // Merge form metadata into trip (Groq doesn't return these fields)
      const trip: GeneratedTrip = {
        ...tripData,
        destination: formData.destination,
        days: formData.days,
        numTravelers: formData.numTravelers,
        travelerType: formData.travelerType,
        interests: formData.interests,
      };
      onTripGenerated(trip, formData);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "שגיאה לא צפויה";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const nextMonths = getNextMonths(6);

  return (
    <div className="space-y-6">
      {/* Section 1: Destination & Budget */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plane className="h-5 w-5 text-primary" />
            לאן ובכמה?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="destination">יעד</Label>
            <Input
              id="destination"
              placeholder="לאן טסים? (למשל: לונדון, טוקיו, ברצלונה)"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="text-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="budget">תקציב לכל הקבוצה</Label>
            <div className="relative">
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₪</span>
              <Input
                id="budget"
                type="number"
                min={1000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="pr-8"
                dir="ltr"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Travelers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-primary" />
            עם מי נוסעים?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="num-travelers">מספר נוסעים</Label>
              <Input
                id="num-travelers"
                type="number"
                min={1}
                max={10}
                value={numTravelers}
                onChange={(e) => setNumTravelers(Math.max(1, Math.min(10, Number(e.target.value))))}
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label>גיל</Label>
              <Select value={ageRange} onValueChange={(v) => setAgeRange(v as AgeRange)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="18-25">18-25</SelectItem>
                  <SelectItem value="25-35">25-35</SelectItem>
                  <SelectItem value="35-50">35-50</SelectItem>
                  <SelectItem value="50+">50+</SelectItem>
                  <SelectItem value="mixed">גילאים מעורבים</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>סוג טיול</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["solo", "couple", "family", "friends"] as TravelerType[]).map((type) => {
                const labels = {
                  solo: { label: "יחיד", emoji: "🧑" },
                  couple: { label: "זוג", emoji: "💑" },
                  family: { label: "משפחה", emoji: "👨‍👩‍👧" },
                  friends: { label: "חברים", emoji: "👯" },
                };
                return (
                  <div
                    key={type}
                    role="button"
                    tabIndex={0}
                    onClick={() => setTravelerType(type)}
                    onKeyDown={(e) => e.key === "Enter" && setTravelerType(type)}
                    className={`p-3 rounded-lg border text-sm font-medium transition-colors text-right cursor-pointer ${
                      travelerType === type
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <span className="ml-2">{labels[type].emoji}</span>
                    {labels[type].label}
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Interests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Heart className="h-5 w-5 text-primary" />
            מה אוהבים לעשות?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">בחרו עד 4 תחומי עניין ({interests.length}/4)</p>
          <div className="grid grid-cols-2 gap-2">
            {INTERESTS.map((item) => {
              const checked = interests.includes(item.id);
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleInterest(item.id)}
                  onKeyDown={(e) => e.key === "Enter" && toggleInterest(item.id)}
                  className={`flex items-center gap-2 p-3 rounded-lg border text-sm text-right transition-colors cursor-pointer ${
                    checked
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Checkbox checked={checked} className="pointer-events-none" />
                  <span className="text-base">{item.emoji}</span>
                  <span className="font-medium">{item.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Dates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" />
            מתי נוסעים?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Flexible toggle */}
          <div className="flex items-center gap-3">
            <Switch
              checked={flexibleDates}
              onCheckedChange={setFlexibleDates}
              id="flexible-toggle"
            />
            <Label htmlFor="flexible-toggle" className="cursor-pointer">
              תאריכים גמישים (בחר חודש)
            </Label>
          </div>

          {flexibleDates ? (
            <div className="space-y-2">
              <Label>חודש טיסה</Label>
              <Select value={flexibleMonth} onValueChange={setFlexibleMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {nextMonths.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">תאריך יציאה</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  min={today}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">תאריך חזרה</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  min={addDays(startDate, 1)}
                  onChange={(e) => handleEndDateChange(e.target.value)}
                  dir="ltr"
                />
              </div>
            </div>
          )}

          {/* Days slider — always shown */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label>משך הטיול</Label>
              <span className="text-primary font-semibold text-lg">{days} ימים</span>
            </div>
            <Slider
              min={1}
              max={21}
              step={1}
              value={[days]}
              onValueChange={handleDaysChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>21 ימים</span>
              <span>יום 1</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <Button
        size="lg"
        className="w-full text-lg h-14"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 ml-2 animate-spin" />
            מייצר את המסלול שלך...
          </>
        ) : (
          <>
            <Plane className="h-5 w-5 ml-2" />
            תכננו לי טיול ✈️
          </>
        )}
      </Button>
    </div>
  );
}
