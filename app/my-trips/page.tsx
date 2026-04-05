import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPin, Calendar, Users, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase-server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import ShareButton from "./ShareButton";

interface TripRow {
  id: string;
  destination: string;
  days: number;
  start_date: string | null;
  end_date: string | null;
  budget: number;
  num_travelers: number;
  created_at: string;
}

export default async function MyTripsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: trips, error } = await supabase
    .from("trips")
    .select("id, destination, days, start_date, end_date, budget, num_travelers, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">הטיולים שלי</h1>
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 ml-2" />
            תכנן טיול חדש
          </Link>
        </Button>
      </div>

      {error && (
        <p className="text-destructive text-sm text-center">שגיאה בטעינת הטיולים</p>
      )}

      {!error && (!trips || trips.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <MapPin className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg mb-2">עוד לא תכננת טיולים</p>
          <p className="text-sm mb-6">תכנן את הטיול הראשון שלך עכשיו!</p>
          <Button asChild>
            <Link href="/">בואו נתכנן ✈️</Link>
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {(trips as TripRow[] ?? []).map((trip) => (
          <Card key={trip.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  {trip.destination}
                </div>
                <Badge variant="outline">{trip.days} ימים</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {trip.start_date && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(trip.start_date)}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {trip.num_travelers} נוסעים
                </div>
                <div>תקציב: {formatCurrency(trip.budget)}</div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">
                  נוצר: {formatDate(trip.created_at)}
                </span>
                <div className="flex gap-2">
                  <ShareButton tripId={trip.id} />
                  <Button size="sm" asChild>
                    <Link href={`/trip/${trip.id}`}>צפה בטיול</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
