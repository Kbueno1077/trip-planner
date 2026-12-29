import { Button } from "@/components/ui/button";
import { demoTrip, demoTripPhoto } from "@/data/mockResult";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Trips from "./_components/Trips";

export default function DemoTripsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Demo Trips</h1>

      <article className="mt-6 grid max-w-3xl overflow-hidden rounded-lg border sm:grid-cols-2">
        <div className="relative min-h-48 bg-muted">
          <Image
            src={demoTripPhoto}
            alt=""
            fill
            sizes="(min-width: 640px) 384px, 100vw"
            className="object-cover object-[center_65%]"
          />
        </div>
        <div className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">{demoTrip.destination}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {demoTrip.duration} · From {demoTrip.origin} · {demoTrip.group_size}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Explore a sample itinerary with hotels, museums, and neighborhood walks.
          </p>
          <Button asChild className="mt-5">
            <Link href={`/view/${demoTrip.id}`}>
              View demo itinerary
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </article>

      <Trips />
    </main>
  );
}
