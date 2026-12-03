import { events } from "../data/events";
import { useSelectedNeighborhood } from "../hooks/useBusinesses";
import { EventCard } from "../components/EventCard";

export function EventsPage() {
  const neighborhood = useSelectedNeighborhood();
  return (
    <div className="events-page">
      <h1>Neighborhood events</h1>
      <p>
        Curated routes through East Village businesses
        {neighborhood.status !== "pilot" && ` — events in ${neighborhood.name} are coming after the pilot`}.
      </p>

      <div className="events-page__list">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
