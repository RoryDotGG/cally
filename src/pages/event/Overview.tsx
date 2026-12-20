import { useState } from "react";
import type { EventDetails, Participant, SlotKey } from "../../../shared/contract.ts";
import { rankWindows } from "../../../shared/rank.ts";
import { longWindow } from "../../lib/dates.ts";
import { heatLevel } from "../../ui/Answer.tsx";
import { Card } from "../../ui/Surface.tsx";
import { SlotGrid } from "./SlotGrid.tsx";
import { canCome, Who } from "./Who.tsx";

type OverviewProps = {
  event: EventDetails;
  participants: Participant[];
  nameOf: (id: string) => string;
};

/** The whole group over every slot. Single slots even when the plan lasts days, unlike the ranking. */
export function Overview({ event, participants, nameOf }: OverviewProps) {
  const [chosen, setChosen] = useState<SlotKey | null>(null);
  const bySlot = new Map(
    rankWindows({ ...event, duration: null }, participants).map((slot) => [slot.slots[0], slot]),
  );
  const detail = chosen === null ? undefined : bySlot.get(chosen);

  return (
    <Card as="section" aria-labelledby="overview" className="stack">
      <h2 id="overview">Everyone, date by date</h2>
      <p className="field-hint">
        The number is how many can come, counting maybes. Darker is more. Choose a date to see who.
      </p>
      <SlotGrid
        event={event}
        label="Everyone's availability"
        onPaint={setChosen}
        slot={(key) => {
          const slot = bySlot.get(key);
          const count = slot ? canCome(slot) : 0;
          return {
            heat: heatLevel(count, participants.length),
            label: `${count} of ${participants.length} can come`,
            pressed: key === chosen,
            // Drawn by CSS: the label already says it, and as text it would run into the day.
            children: <span className="heat-count" data-count={count} />,
          };
        }}
      />
      <div aria-live="polite" className="overview-detail">
        {detail && (
          <>
            <h3>{longWindow(detail.slots)}</h3>
            <Who window={detail} nameOf={nameOf} />
          </>
        )}
      </div>
    </Card>
  );
}
