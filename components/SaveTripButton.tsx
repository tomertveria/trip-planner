"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, Loader2, Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase";
import AuthModal from "@/components/AuthModal";
import type { GeneratedTrip, TripFormData } from "@/types/trip";

interface Props {
  trip: GeneratedTrip;
  formData: TripFormData;
}

export default function SaveTripButton({ trip, formData }: Props) {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const supabase = createClient();

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setAuthOpen(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/save-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripData: trip, formData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setSaved(true);
      setSavedId(data.id);
      toast.success("הטיול נשמר בהצלחה! 🎉");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "שגיאה בשמירה";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (savedId) {
      navigator.clipboard.writeText(`${window.location.origin}/trip/${savedId}`);
      toast.success("הקישור הועתק!");
    } else {
      // Share current URL
      navigator.clipboard.writeText(window.location.href);
      toast.success("הקישור הועתק!");
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          onClick={handleSave}
          disabled={loading || saved}
          variant={saved ? "secondary" : "default"}
          className="flex-1"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4 ml-2 text-green-500" />
          ) : (
            <Bookmark className="h-4 w-4 ml-2" />
          )}
          {saved ? "נשמר!" : "שמור טיול"}
        </Button>

        <Button variant="outline" onClick={handleShare}>
          <Share2 className="h-4 w-4 ml-2" />
          שתף
        </Button>
      </div>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
