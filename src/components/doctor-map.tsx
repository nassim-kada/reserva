"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { MapPin } from "lucide-react";

export type MapDoctor = {
  id: number;
  name: string;
  specialty: string;
  city: string;
  clinicName?: string | null;
  isOpen?: boolean;
  latitude: number;
  longitude: number;
};

type Props = {
  doctors: MapDoctor[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  onDoctorClick?: (id: number) => void;
  userLocation?: [number, number] | null;
};

export function DoctorMap({ doctors, center, zoom = 12, height = "320px", onDoctorClick, userLocation }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  const defaultCenter: [number, number] = center ?? (
    doctors.length > 0
      ? [doctors[0].latitude, doctors[0].longitude]
      : [36.7538, 3.0588]
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const leaflet = await import("leaflet");

      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      if (!containerRef.current) return;

      const L = leaflet.default ?? leaflet;

      let map: import("leaflet").Map;
      try {
        map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: false });
      } catch {
        return;
      }

      if (cancelled) {
        map.remove();
        return;
      }

      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      map.setView(defaultCenter, zoom);

      const pinHtml = (gradient: string) => `<div style="
        width:34px;height:34px;border-radius:50% 50% 50% 0;
        background:${gradient};
        border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);
        transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;
      "><span style="transform:rotate(45deg);font-size:14px">+</span></div>`;

      const doctorIcon = L.divIcon({
        html: pinHtml("linear-gradient(135deg,#2B7FE8,#1CC9A4)"),
        className: "",
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -36],
      });

      const openDoctorIcon = L.divIcon({
        html: pinHtml("linear-gradient(135deg,#1CC9A4,#059669)"),
        className: "",
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -36],
      });

      for (const doc of doctors) {
        const marker = L.marker([doc.latitude, doc.longitude], {
          icon: doc.isOpen ? openDoctorIcon : doctorIcon,
        }).addTo(map);

        marker.bindPopup(`
          <div style="min-width:160px;font-family:system-ui,sans-serif">
            <div style="font-weight:600;font-size:13px;color:#1a1a2e;margin-bottom:2px">${doc.name}</div>
            <div style="font-size:11px;color:#2B7FE8;margin-bottom:2px">${doc.specialty}</div>
            ${doc.clinicName ? `<div style="font-size:11px;color:#666">${doc.clinicName}</div>` : ""}
            <div style="font-size:11px;color:#888;margin-bottom:6px">${doc.city}</div>
            <div style="display:flex;align-items:center;gap:4px;margin-bottom:6px">
              <span style="width:7px;height:7px;border-radius:50%;background:${doc.isOpen ? "#1CC9A4" : "#9ca3af"};display:inline-block"></span>
              <span style="font-size:11px;color:${doc.isOpen ? "#059669" : "#6b7280"}">${doc.isOpen ? "Open now" : "Closed"}</span>
            </div>
            ${onDoctorClick ? `<button onclick="window.__mapClick(${doc.id})" style="
              width:100%;padding:5px 0;background:linear-gradient(135deg,#2B7FE8,#1CC9A4);
              color:white;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer
            ">View Profile</button>` : ""}
          </div>
        `, { maxWidth: 200 });

        if (onDoctorClick) {
          marker.on("click", () => marker.openPopup());
        }
      }

      if (onDoctorClick) {
        (window as unknown as Record<string, unknown>).__mapClick = onDoctorClick;
      }

      if (userLocation) {
        const userIcon = L.divIcon({
          html: `<div style="
            width:18px;height:18px;border-radius:50%;
            background:#162B6E;border:3px solid white;
            box-shadow:0 0 0 3px rgba(22,43,110,0.3)
          "></div>`,
          className: "",
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        L.marker(userLocation, { icon: userIcon })
          .addTo(map)
          .bindPopup("<b>Your location</b>");

        if (doctors.length === 0) {
          map.setView(userLocation, zoom);
        } else {
          const bounds = L.latLngBounds([userLocation, ...doctors.map(d => [d.latitude, d.longitude] as [number, number])]);
          map.fitBounds(bounds, { padding: [40, 40] });
        }
      } else if (doctors.length > 1) {
        const bounds = L.latLngBounds(doctors.map(d => [d.latitude, d.longitude] as [number, number]));
        map.fitBounds(bounds, { padding: [40, 40] });
      }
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
    };
  }, [JSON.stringify(doctors), JSON.stringify(center), zoom, JSON.stringify(userLocation)]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm" style={{ height }}>
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}

export function MapPlaceholder({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-400" style={{ height: "240px" }}>
      <MapPin className="w-8 h-8 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
