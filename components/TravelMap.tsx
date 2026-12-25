"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Fragment, useEffect, useMemo, useRef } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import type { Activity, ActivityType, TripPlan } from "@/types/travel";

export interface TravelMapProps {
  trip: TripPlan | null;
  selectedActivity?: Activity | null;
  onSelectActivity?: (activity: Activity) => void;
}

const TYPE_STYLES: Record<
  ActivityType,
  { color: string; bgClass: string; textClass: string; label: string }
> = {
  attraction: {
    color: "#2563eb",
    bgClass: "bg-blue-100",
    textClass: "text-blue-700",
    label: "Attraction",
  },
  restaurant: {
    color: "#ea580c",
    bgClass: "bg-orange-100",
    textClass: "text-orange-700",
    label: "Restaurant",
  },
  hotel: {
    color: "#7c3aed",
    bgClass: "bg-purple-100",
    textClass: "text-purple-700",
    label: "Hotel",
  },
  activity: {
    color: "#16a34a",
    bgClass: "bg-green-100",
    textClass: "text-green-700",
    label: "Activity",
  },
};

const DAY_LINE_COLORS = [
  "#2563eb",
  "#0d9488",
  "#7c3aed",
  "#ea580c",
  "#db2777",
  "#4f46e5",
];

function isValidCoord(activity: Activity): boolean {
  return (
    Number.isFinite(activity.lat) &&
    Number.isFinite(activity.lng) &&
    activity.lat >= -90 &&
    activity.lat <= 90 &&
    activity.lng >= -180 &&
    activity.lng <= 180
  );
}

function getActivityKey(day: number, index: number, activity: Activity): string {
  return `${day}-${index}-${activity.name}-${activity.lat}-${activity.lng}`;
}

function isSameActivity(
  a: Activity | null | undefined,
  b: Activity | null | undefined,
): boolean {
  if (!a || !b) return false;
  return (
    a.name === b.name &&
    a.time === b.time &&
    a.lat === b.lat &&
    a.lng === b.lng
  );
}

function createMarkerIcon(
  type: ActivityType,
  order: number,
  isSelected: boolean,
): L.DivIcon {
  const { color } = TYPE_STYLES[type];
  const size = isSelected ? 36 : 28;
  const borderWidth = isSelected ? 3 : 2;
  const fontSize = isSelected ? 13 : 11;
  const shadow = isSelected
    ? `0 0 0 5px ${color}40, 0 6px 14px rgba(15, 23, 42, 0.35)`
    : "0 3px 8px rgba(15, 23, 42, 0.28)";

  return L.divIcon({
    className: "travel-map-marker",
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background-color: ${color};
      border: ${borderWidth}px solid #ffffff;
      color: #ffffff;
      font-size: ${fontSize}px;
      font-weight: 700;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: ${shadow};
      transition: transform 0.15s ease;
      cursor: pointer;
    ">${order}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

interface MapControllerProps {
  trip: TripPlan | null;
  selectedActivity?: Activity | null;
  markerRefs: React.RefObject<Map<string, L.Marker>>;
}

function MapController({
  trip,
  selectedActivity,
  markerRefs,
}: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      map.invalidateSize();
    });
    return () => cancelAnimationFrame(frameId);
  }, [map]);

  useEffect(() => {
    if (!trip) return;

    const points: [number, number][] = [];
    for (const dayPlan of trip.itinerary) {
      for (const activity of dayPlan.activities) {
        if (isValidCoord(activity)) {
          points.push([activity.lat, activity.lng]);
        }
      }
    }

    if (points.length === 0) return;

    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, {
      padding: [48, 48],
      maxZoom: 15,
      animate: true,
    });
  }, [trip, map]);

  useEffect(() => {
    if (!selectedActivity || !isValidCoord(selectedActivity)) return;

    map.flyTo(
      [selectedActivity.lat, selectedActivity.lng],
      Math.max(map.getZoom(), 15),
      { duration: 0.85 },
    );

    if (!trip) return;
    for (const dayPlan of trip.itinerary) {
      const validActivities = dayPlan.activities.filter(isValidCoord);
      for (let i = 0; i < validActivities.length; i++) {
        const candidate = validActivities[i];
        if (isSameActivity(candidate, selectedActivity)) {
          const key = getActivityKey(dayPlan.day, i, candidate);
          const marker = markerRefs.current?.get(key);
          if (marker) {
            marker.openPopup();
          }
          return;
        }
      }
    }
  }, [selectedActivity, trip, map, markerRefs]);

  return null;
}

export default function TravelMap({
  trip,
  selectedActivity = null,
  onSelectActivity,
}: TravelMapProps) {
  const markerRefs = useRef<Map<string, L.Marker>>(new Map());

  const dayRoutes = useMemo(() => {
    if (!trip) return [];
    return trip.itinerary.map((dayPlan, dayIndex) => {
      const validActivities = dayPlan.activities.filter(isValidCoord);
      const positions: [number, number][] = validActivities.map((a) => [
        a.lat,
        a.lng,
      ]);
      const lineColor = DAY_LINE_COLORS[dayIndex % DAY_LINE_COLORS.length];
      return {
        day: dayPlan.day,
        theme: dayPlan.theme,
        activities: validActivities,
        positions,
        lineColor,
      };
    });
  }, [trip]);

  return (
    <div className="relative h-full w-full min-h-[400px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        scrollWheelZoom
        className="h-full w-full min-h-[400px]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          trip={trip}
          selectedActivity={selectedActivity}
          markerRefs={markerRefs}
        />

        {dayRoutes.map((route) => (
          <Fragment key={`day-${route.day}`}>
            {route.positions.length >= 2 && (
              <Polyline
                positions={route.positions}
                pathOptions={{
                  color: route.lineColor,
                  weight: 3,
                  opacity: 0.65,
                  dashArray: "6 6",
                }}
              />
            )}

            {route.activities.map((activity, idx) => {
              const key = getActivityKey(route.day, idx, activity);
              const isSelected = isSameActivity(activity, selectedActivity);
              const style = TYPE_STYLES[activity.type];

              return (
                <Marker
                  key={key}
                  position={[activity.lat, activity.lng]}
                  icon={createMarkerIcon(activity.type, idx + 1, isSelected)}
                  zIndexOffset={isSelected ? 1000 : idx}
                  ref={(instance) => {
                    if (instance) {
                      markerRefs.current.set(key, instance);
                    } else {
                      markerRefs.current.delete(key);
                    }
                  }}
                  eventHandlers={{
                    click: () => {
                      onSelectActivity?.(activity);
                    },
                  }}
                >
                  <Popup maxWidth={280}>
                    <div className="space-y-1.5 text-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.bgClass} ${style.textClass}`}
                        >
                          {style.label}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          Day {route.day}
                        </span>
                      </div>

                      <h3 className="text-sm font-semibold leading-snug text-slate-900">
                        {activity.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600">
                        <span>{activity.time}</span>
                        <span aria-hidden="true">•</span>
                        <span>{activity.estimatedCost}</span>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600">
                        {activity.description}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </Fragment>
        ))}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-sm">
        {(Object.keys(TYPE_STYLES) as ActivityType[]).map((type) => (
          <span key={type} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: TYPE_STYLES[type].color }}
            />
            {TYPE_STYLES[type].label}
          </span>
        ))}
      </div>
    </div>
  );
}
