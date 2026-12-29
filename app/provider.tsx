"use client";

import { TripDetailContext } from "@/context/TripDetailContext";
import { TripPlan } from "@/types/trip_details";
import React, { useState } from "react";
import Header from "./_components/Header";

function Provider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [tripDetails, setTripDetails] = useState<TripPlan | null>(null);

  return (
    <TripDetailContext.Provider value={{ tripDetails, setTripDetails }}>
      <Header />
      {children}
    </TripDetailContext.Provider>
  );
}

export default Provider;
