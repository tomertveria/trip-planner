"use client";
import { useState } from "react";
import { Plane } from "lucide-react";
import TripForm from "@/components/TripForm";
import TripResults from "@/components/TripResults";
import type { GeneratedTrip, TripFormData } from "@/types/trip";

export default function HomePage() {
  const [trip, setTrip] = useState<GeneratedTrip | null>(null);
  const [formData, setFormData] = useState<TripFormData | null>(null);

  const handleTripGenerated = (generatedTrip: GeneratedTrip, form: TripFormData) => {
    setTrip(generatedTrip);
    setFormData(form);
    // Scroll to results
    setTimeout(() => {
      document.getElementById("trip-results")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleReset = () => {
    setTrip(null);
    setFormData(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-b from-primary/10 to-background py-12 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Plane className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold">מתכנן הטיולים שלך</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            ת��ר לנו את החלום — נייצר לך מסלול מותאם אישית עם טיסות אמיתיות
          </p>
        </div>
      </div>

      <div className="container mx-auto max-w-2xl px-4 pb-16">
        {!trip ? (
          <div className="mt-8">
            <TripForm onTripGenerated={handleTripGenerated} />
          </div>
        ) : (
          <div id="trip-results" className="mt-8">
            <TripResults
              trip={trip}
              formData={formData!}
              onReset={handleReset}
            />
          </div>
        )}
      </div>
    </div>
  );
}
