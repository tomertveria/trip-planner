import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase-server";
import TripPageClient from "./TripPageClient";
import type { GeneratedTrip, TripFormData, TravelerType, AgeRange, Interest } from "@/types/trip";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("trips")
    .select("destination, days, budget")
    .eq("id", id)
    .eq("is_public", true)
    .single();

  if (!data) return { title: "טיול לא נמצא" };

  return {
    title: `טיול ל${data.destination} - ${data.days} ימים`,
    description: `מסלול טיול מותאם אישית ל${data.destination} עם תקציב של ₪${data.budget}`,
    openGraph: {
      title: `טיול ל${data.destination} - ${data.days} ימים`,
      description: `תקציב: ₪${data.budget} · ${data.days} ימים`,
    },
  };
}

export default async function TripPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("id", id)
    .eq("is_public", true)
    .single();

  if (error || !data) notFound();

  const trip: GeneratedTrip = data.trip_data;
  const formData: TripFormData = {
    destination: data.destination,
    budget: data.budget,
    days: data.days,
    startDate: data.start_date ?? "",
    endDate: data.end_date ?? "",
    flexibleDates: !data.start_date,
    flexibleMonth: "",
    numTravelers: data.num_travelers,
    travelerType: data.traveler_type as TravelerType,
    ageRange: data.age_range as AgeRange,
    interests: (data.interests ?? []) as Interest[],
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <TripPageClient trip={trip} formData={formData} />
    </div>
  );
}
