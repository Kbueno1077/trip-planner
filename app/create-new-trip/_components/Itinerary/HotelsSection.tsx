import type { Hotel } from "@/types/trip_details";
import { HotelCard } from "./HotelCard";

interface HotelsSectionProps {
  hotels: Hotel[];
  loadPhotos?: boolean;
}

export function HotelsSection({ hotels, loadPhotos }: HotelsSectionProps) {
  return (
    <div className="flex flex-wrap gap-4">
      {hotels.map((hotel) => (
        <HotelCard key={hotel.hotel_name} hotel={hotel} loadPhoto={loadPhotos} />
      ))}
    </div>
  );
}
