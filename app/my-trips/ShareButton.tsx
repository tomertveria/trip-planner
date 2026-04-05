"use client";
import { toast } from "sonner";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ShareButton({ tripId }: { tripId: string }) {
  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/trip/${tripId}`);
    toast.success("הקישור הועתק!");
  };
  return (
    <Button size="sm" variant="outline" onClick={handleShare}>
      <Share2 className="h-3 w-3 ml-1" />
      שתף
    </Button>
  );
}
