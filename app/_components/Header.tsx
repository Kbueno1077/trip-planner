"use client";

import { Button } from "@/components/ui/button";
import { useTripDetailContext } from "@/context/TripDetailContext";
import Image from "next/image";
import Link from "next/link";

function Header() {
  const { setTripDetails } = useTripDetailContext();

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <Image src="/logoipsum.svg" alt="" width={28} height={28} />
          <span className="text-sm sm:text-base">Trip Planner</span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" asChild className="px-2 sm:px-4">
            <Link href="/my-trips">Demo Trips</Link>
          </Button>
          <Button variant="outline" asChild className="px-2 sm:px-4">
            <Link href="/create-new-trip" onClick={() => setTripDetails(null)}>
              New trip
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

export default Header;
