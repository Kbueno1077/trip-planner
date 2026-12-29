import type { Activity } from "@/types/trip_details";
import { ActivityCard } from "./ActivityCard";

interface DayActivitiesProps {
  activities: Activity[];
  loadPhotos?: boolean;
}

export function DayActivities({ activities, loadPhotos }: DayActivitiesProps) {
  return (
    <div className="flex flex-wrap gap-4">
      {activities.map((activity, index) => (
        <ActivityCard key={index} activity={activity} loadPhoto={loadPhotos} />
      ))}
    </div>
  );
}
