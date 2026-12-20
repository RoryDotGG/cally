import { useState } from "react";
import type { EventView, Participant, SlotKey } from "../../../shared/contract.ts";
import { Button } from "../../ui/Button.tsx";
import { Badge, Card } from "../../ui/Surface.tsx";
import { ConfirmDialog } from "./ConfirmDialog.tsx";
import { findMe } from "./draft.ts";
import type { EventStore } from "./store.ts";
import { isolate } from "./verdict.ts";
import { ShortList } from "./Who.tsx";

function summary({ answers }: Participant, slots: SlotKey[]): string {
  const given = slots.map((slot) => answers[slot] ?? "not answered");
  const count = (state: string) => given.filter((value) => value === state).length;
  if (count("not answered") === slots.length) return "Has not answered yet";
  return ["free", "maybe", "busy", "not answered"]
    .filter((state) => count(state) > 0)
    .map((state) => `${count(state)} ${state}`)
    .join(", ");
}

type PeopleProps = { view: EventView; slots: SlotKey[]; store: EventStore };

export function People({ view, slots, store }: PeopleProps) {
  const [leaving, setLeaving] = useState(false);
  const [removing, setRemoving] = useState<Participant | null>(null);
  const me = findMe(view);

  return (
    <Card as="section" aria-labelledby="people" className="stack">
      <h2 id="people" tabIndex={-1}>
        Who is in
      </h2>
      <ShortList
        className="people"
        items={view.participants}
        limit={10}
        noun="people"
        render={(person) => (
          <li key={person.id}>
            <div className="person">
              <p className="person-name">
                <bdi>{person.name}</bdi> {person.isHost && <Badge>Host</Badge>}{" "}
                {person === me && <Badge>You</Badge>}
              </p>
              <p className="field-hint">{summary(person, slots)}</p>
            </div>
            {me?.isHost && person !== me && (
              <Button variant="quiet" onClick={() => setRemoving(person)}>
                Remove
                <span className="visually-hidden">
                  {" "}
                  <bdi>{person.name}</bdi>
                </span>
              </Button>
            )}
          </li>
        )}
      />
      {me && !me.isHost && (
        <div>
          <Button onClick={() => setLeaving(true)}>Leave event</Button>
        </div>
      )}
      <ConfirmDialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title="Leave this event?"
        verb="Leave event"
        action={async () => (me ? store.leave(me) : null)}
        focusAfter="event-title"
      >
        <p>Your name and answers are deleted. You can join again with the group link.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={`Remove ${isolate(removing?.name ?? "")}?`}
        verb={
          <span>
            Remove <bdi>{removing?.name}</bdi>
          </span>
        }
        action={async () => (removing ? store.remove(removing) : null)}
        focusAfter="people"
      >
        <p>Their answers are deleted. They can join again if they still have the group link.</p>
      </ConfirmDialog>
    </Card>
  );
}
