import type { EventView } from "../../../shared/contract.ts";
import { durationLabel, shortDate } from "../../lib/dates.ts";

export function Details({ view }: { view: EventView }) {
  const { event, participants } = view;
  const host = participants.find((person) => person.isHost);
  const [first, last] = [event.dates[0] ?? "", event.dates.at(-1) ?? ""];
  const count = event.dates.length;
  return (
    <header className="event-details">
      <h1 tabIndex={-1} id="event-title">
        {event.title}
      </h1>
      <ul className="event-facts">
        {host && (
          <li>
            Planned by <bdi>{host.name}</bdi>
          </li>
        )}
        {event.location && <li>{event.location}</li>}
        <li>{durationLabel(event.duration)}</li>
        <li>
          {count === 1
            ? shortDate(first)
            : `${count} dates, ${shortDate(first)} to ${shortDate(last)}`}
        </li>
      </ul>
      {event.description && <p className="event-description">{event.description}</p>}
    </header>
  );
}
