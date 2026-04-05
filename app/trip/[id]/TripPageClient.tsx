"use client";
import { useRouter } from "next/navigation";
import TripResults from "@/components/TripResults";
import type { GeneratedTrip, TripFormData } from "@/types/trip";

interface Props {
  trip: GeneratedTrip;
  formData: TripFormData;
}

export default function TripPageClient({ trip, formData }: Props) {
  const router = useRouter();
  return (
    <TripResults
      trip={trip}
      formData={formData}
      onReset={() => router.push("/")}
    />
  );
}
