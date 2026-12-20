import type { SlotKey } from "../../../shared/contract.ts";
import type { RankedWindow } from "../../../shared/rank.ts";
import { longWindow } from "../../lib/dates.ts";
import { Button } from "../../ui/Button.tsx";
import { Badge, Card } from "../../ui/Surface.tsx";
import { verdict } from "./verdict.ts";
import { canCome, ShortList, total, Who } from "./Who.tsx";

type BestDatesProps = {
  ranked: RankedWindow[];
  nameOf: (id: string) => string;
  /** The host has decided, so there is no more to say about which date is closest. */
  isFinal: boolean;
  /** The ranking counts answers that have not been saved. */
  unsaved: boolean;
  /** Given to the host while the event is open. */
  onFinal?: ((slot: SlotKey) => void) | undefined;
};

export function BestDates({ ranked, nameOf, isFinal, unsaved, onFinal }: BestDatesProps) {
  const renderWindow = (window: RankedWindow) => {
    const [slot = ""] = window.slots;
    const date = longWindow(window.slots);
    const answered = window.unanswered.length < total(window);
    const everyone = window.everyone && total(window) > 1;
    return (
      <li key={slot} className="best-date">
        <div className="best-date-head">
          {answered && (
            <span className="rank">
              <span className="visually-hidden">Rank </span>
              {window.rank}
            </span>
          )}
          <div className="best-date-title">
            <h3>{date}</h3>
            {everyone ? (
              <Badge solid>Everyone can come</Badge>
            ) : (
              <p className="field-hint">
                {answered ? `${canCome(window)} of ${total(window)} can come` : "No answers yet"}
              </p>
            )}
          </div>
          {onFinal && (
            <Button onClick={() => onFinal(slot)}>
              Make final<span className="visually-hidden">: {date}</span>
            </Button>
          )}
        </div>
        {answered && <Who window={window} nameOf={nameOf} />}
      </li>
    );
  };

  return (
    <Card as="section" aria-labelledby="best-dates" className="stack best-dates">
      <h2 id="best-dates" tabIndex={-1}>
        Best dates
      </h2>
      {!isFinal && <p>{verdict(ranked, nameOf)}</p>}
      {unsaved && <p className="field-hint">Counts answers you have not saved yet.</p>}
      <ShortList
        items={ranked}
        limit={5}
        noun="dates"
        render={renderWindow}
        className="best-dates-list"
      />
    </Card>
  );
}
