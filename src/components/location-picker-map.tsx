"use client";
import { useEffect, useRef } from "react";

type Props = {
  value: [number, number] | null;
  onChange: (coords: [number, number]) => void;
  height?: string;
};

export function LocationPickerMap({ value, onChange, height = "300px" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const leaflet = await import("leaflet");
      if (cancelled || !containerRef.current) return;

      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

      const L = leaflet.default ?? leaflet;
      let map: import("leaflet").Map;
      try {
        map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true });
      } catch { return; }
      if (cancelled) { map.remove(); return; }

      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      const center: [number, number] = value ?? [36.7538, 3.0588];
      map.setView(center, value ? 14 : 6);

      const pinIcon = L.divIcon({
        html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:linear-gradient(135deg,#2B7FE8,#1CC9A4);border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);transform:rotate(-45deg)"></div>`,
        className: "",
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      if (value) {
        markerRef.current = L.marker(value, { icon: pinIcon, draggable: true }).addTo(map);
        markerRef.current.on("dragend", () => {
          const pos = markerRef.current?.getLatLng();
          if (pos) onChange([parseFloat(pos.lat.toFixed(6)), parseFloat(pos.lng.toFixed(6))]);
        });
      }

      map.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        const coords: [number, number] = [parseFloat(e.latlng.lat.toFixed(6)), parseFloat(e.latlng.lng.toFixed(6))];
        if (markerRef.current) {
          markerRef.current.setLatLng(coords);
        } else {
          markerRef.current = L.marker(coords, { icon: pinIcon, draggable: true }).addTo(map);
          markerRef.current.on("dragend", () => {
            const pos = markerRef.current?.getLatLng();
            if (pos) onChange([parseFloat(pos.lat.toFixed(6)), parseFloat(pos.lng.toFixed(6))]);
          });
        }
        onChange(coords);
      });
    }

    init();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        try {
          mapRef.current.stop();
          mapRef.current.remove();
        } catch (_) {
          // ignore errors during cleanup if container was already detached
        }
        mapRef.current = null;
      }
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !value) return;
    markerRef.current?.setLatLng(value);
    mapRef.current.setView(value, mapRef.current.getZoom());
  }, [JSON.stringify(value)]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-200" style={{ height }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}
