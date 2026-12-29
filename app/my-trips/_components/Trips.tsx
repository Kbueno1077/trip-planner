"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedTrips, type SavedTrip } from "@/hooks/use-saved-trips";
import { ArrowRight, Calendar, DollarSign, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function Trips() {
  const router = useRouter();
  const { trips, isLoading } = useSavedTrips();

  const [photoByDestination, setPhotoByDestination] = useState<
    Record<string, string>
  >({});
  const isFetchingRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPhotoForDestination(destination: string) {
      try {
        isFetchingRef.current[destination] = true;
        const res = await fetch("/api/google-place-details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ placeName: destination }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { photo?: string };
        if (data?.photo) {
          setPhotoByDestination((prev) => ({
            ...prev,
            [destination]: data.photo!,
          }));
        }
      } catch {
        // ignore error
      } finally {
        isFetchingRef.current[destination] = false;
      }
    }

    trips.forEach((trip) => {
      const dest = trip.destination;
      if (!dest) return;
      if (photoByDestination[dest]) return;
      if (isFetchingRef.current[dest]) return;
      fetchPhotoForDestination(dest);
    });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trips]);

  const handleOpenTrip = (trip: SavedTrip) => {
    router.push(`/view/${trip.id}`);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-4/5" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-9 w-24" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (!trips.length) return null;

  return (
    <section className="mt-10" aria-labelledby="saved-trips-heading">
      <h2 id="saved-trips-heading" className="mb-4 text-xl font-semibold">Saved trips</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trips.map((trip) => {
          const destination = trip.destination ?? "Unknown";
          const origin = trip.origin ?? "";
          const duration = trip.duration ?? "";
          const groupSize = trip.group_size ?? "";
          const budget = trip.budget ?? "";

          const photoUrl = destination
            ? photoByDestination[destination]
            : undefined;

          return (
            <Card
              key={trip.id}
              className="cursor-pointer transition hover:shadow-md p-2"
              onClick={() => handleOpenTrip(trip)}
            >
              <div className="relative h-36 w-full overflow-hidden rounded-xl">
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={`${destination} photo`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                    priority={false}
                  />
                ) : (
                  <Skeleton className="h-full w-full" />
                )}
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-1">{destination}</CardTitle>
                <CardDescription className="line-clamp-1">
                  {origin ? `From ${origin}` : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {duration && (
                  <Badge variant="secondary" className="inline-flex gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {duration}
                  </Badge>
                )}
                {groupSize && (
                  <Badge variant="secondary" className="inline-flex gap-1">
                    <Users className="h-3.5 w-3.5" /> {groupSize}
                  </Badge>
                )}
                {budget && (
                  <Badge variant="secondary" className="inline-flex gap-1">
                    <DollarSign className="h-3.5 w-3.5" /> {budget}
                  </Badge>
                )}
              </CardContent>
              <CardFooter>
                <div className="flex items-center justify-end gap-2 w-full">
                  <div className="flex gap-2 items-center">
                    <span className="text-sm">View Trip</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export default Trips;
