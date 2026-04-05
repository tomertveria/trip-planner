"use client";
import { useEffect, useRef } from "react";
import type { Attraction } from "@/types/trip";

interface Props {
  attractions: Attraction[];
  destination: string;
}

export default function TripMap({ attractions, destination }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Filter attractions with valid coordinates
    const validAttractions = attractions.filter(
      (a) => a.lat && a.lng && Math.abs(a.lat) <= 90 && Math.abs(a.lng) <= 180
    );

    if (validAttractions.length === 0) return;

    // Dynamically import Leaflet (client-only)
    // Inject Leaflet CSS once
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    import("leaflet").then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;

      const firstAttr = validAttractions[0];
      const map = L.map(mapRef.current, {
        center: [firstAttr.lat!, firstAttr.lng!],
        zoom: 13,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      // Custom marker icon
      const icon = L.divIcon({
        html: `<div style="background:#3b82f6;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
        className: "",
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });

      validAttractions.forEach((attraction) => {
        const marker = L.marker([attraction.lat!, attraction.lng!], { icon });
        marker
          .bindPopup(
            `<div dir="rtl" style="font-family:sans-serif;min-width:150px">
              <strong>${attraction.name}</strong>
              <p style="margin:4px 0;font-size:12px;color:#666">${attraction.description}</p>
              ${attraction.cost > 0 ? `<p style="margin:0;font-size:12px">כניסה: ₪${attraction.cost}</p>` : ""}
            </div>`
          )
          .addTo(map);
      });

      // Fit bounds if multiple markers
      if (validAttractions.length > 1) {
        const bounds = L.latLngBounds(
          validAttractions.map((a) => [a.lat!, a.lng!])
        );
        map.fitBounds(bounds, { padding: [20, 20] });
      }

      mapInstanceRef.current = map;
    });

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, [attractions]);

  const hasCoords = attractions.some((a) => a.lat && a.lng);

  if (!hasCoords) {
    return (
      <div className="h-64 bg-muted/30 rounded-lg flex items-center justify-center text-muted-foreground text-sm">
        מפה תהיה זמינה לאחר יצירת המסלול
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className="h-80 rounded-lg overflow-hidden border border-border"
      style={{ zIndex: 1 }}
    />
  );
}
