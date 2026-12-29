"use client";

import { tripPlanSchema } from "@/app/api/generate-trip/structuredData";
import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

const savedTripSchema = tripPlanSchema.shape.trip_plan.extend({
  id: z.string().min(1),
});
export type SavedTrip = z.infer<typeof savedTripSchema>;

const changeEvent = "trip-planner:saved-trips";
const storageKey = "trip-planner:trips";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

function parseTrips(value: string | null): SavedTrip[] {
  try {
    const trips = JSON.parse(value ?? "[]");
    if (!Array.isArray(trips)) return [];

    return trips.flatMap((trip) => {
      const result = savedTripSchema.safeParse(trip);
      return result.success ? [result.data] : [];
    });
  } catch {
    return [];
  }
}

function saveTrip(trip: SavedTrip) {
  try {
    const saved = parseTrips(window.localStorage.getItem(storageKey));
    const updated = [trip, ...saved.filter((item) => item.id !== trip.id)];
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    throw new Error(
      "This browser couldn’t save your trip. Check that local storage is available and try again.",
    );
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useSavedTrips() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    () => undefined,
  );

  const trips = useMemo(() => parseTrips(snapshot ?? null), [snapshot]);

  return { trips, saveTrip, isLoading: snapshot === undefined };
}
