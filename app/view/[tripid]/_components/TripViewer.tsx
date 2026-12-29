"use client";

import { DayActivities } from "@/app/create-new-trip/_components/Itinerary/DayActivities";
import { HotelsSection } from "@/app/create-new-trip/_components/Itinerary/HotelsSection";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Timeline } from "@/components/ui/timeline";
import { useTripDetailContext } from "@/context/TripDetailContext";
import { demoTripPhoto } from "@/data/mockResult";
import { useSavedTrips } from "@/hooks/use-saved-trips";
import type { TripPlan } from "@/types/trip_details";
import Image from "next/image";
import React from "react";
import MapPopup from "./MapPopup";

interface TripViewerProps {
  tripId: string;
  sampleTrip?: TripPlan;
}

export function TripViewer({ tripId, sampleTrip }: TripViewerProps) {
  const { trips, isLoading } = useSavedTrips();
  const { setTripDetails } = useTripDetailContext();
  const tripDetails = sampleTrip ?? trips.find((trip) => trip.id === tripId);

  React.useEffect(() => {
    if (tripDetails) {
      setTripDetails(tripDetails);
    }
  }, [tripDetails, setTripDetails]);

  if (isLoading && !sampleTrip) {
    return (
      <div className="w-full">
        <div className="relative h-48 md:h-64 w-full overflow-hidden">
          <Skeleton className="absolute inset-0 h-full w-full" />
        </div>
        <div className="max-w-7xl mx-auto py-5 px-4">
          <Skeleton className="h-8 w-96 mb-4" />
          <Skeleton className="h-4 w-64 mb-6" />
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-32 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!tripDetails) {
    return (
      <div className="max-w-7xl mx-auto py-20 px-4">
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Trip not found</CardTitle>
            <CardDescription>
              This trip isn&apos;t saved in this browser.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const data = [
    {
      title: "Hotels",
      content: <HotelsSection hotels={tripDetails.hotels} loadPhotos={!sampleTrip} />,
    },
    ...tripDetails.itinerary.map((dayData) => ({
      title: `Day ${dayData.day}`,
      content: <DayActivities activities={dayData.activities} loadPhotos={!sampleTrip} />,
    })),
  ];

  return (
    <HeroItinerary
      tripDestination={tripDetails.destination}
      coverPhoto={sampleTrip ? demoTripPhoto : undefined}
    >
      <div className="w-full px-4 py-8">
        <Timeline data={data} tripDetails={tripDetails} />
      </div>

      {process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN && <MapPopup />}
    </HeroItinerary>
  );
}

function HeroItinerary({
  tripDestination,
  coverPhoto,
  children,
}: {
  tripDestination: string;
  coverPhoto?: string;
  children: React.ReactNode;
}) {
  const [photoUrl, setPhotoUrl] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(!coverPhoto);

  React.useEffect(() => {
    if (coverPhoto) return;

    let isMounted = true;
    const controller = new AbortController();
    async function run() {
      try {
        setLoading(true);
        const res = await fetch("/api/google-place-details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ placeName: tripDestination }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { photo?: string };
        if (isMounted) setPhotoUrl(data.photo ?? null);
      } catch {
        if (isMounted) setPhotoUrl(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (tripDestination) run();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [coverPhoto, tripDestination]);

  const imageSrc = coverPhoto ?? photoUrl;

  return (
    <div className="w-full">
      <div className="relative h-64 md:h-96 w-full overflow-hidden">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            priority={false}
          />
        ) : loading ? (
          <Skeleton className="absolute inset-0 h-full w-full" />
        ) : (
          <div className="absolute inset-0 bg-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <div className="bg-white/10 w-fit backdrop-blur-sm rounded-lg p-3  shadow-lg">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-primary drop-shadow-lg">
              {tripDestination}
            </h2>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
