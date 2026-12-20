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
  /** The ranking counts answers that have not been saved. */
  unsaved: boolean;
  /** Given to the host while the event is open. */
  onFinal?: ((slot: SlotKey) => void) | undefined;
};

export function BestDates({ ranked, nameOf, unsaved, onFinal }: BestDatesProps) {
  const renderWindow = (window: RankedWindow) => {
    const [slot = ""] = window.slots;
    const date = longWindow(window.slots);
    return (
      <li key={slot} className="best-date">
        <div className="best-date-head">
          <h3>{date}</h3>
          <Badge solid={window.everyone && total(window) > 1}>
            {window.everyone && total(window) > 1
              ? "Everyone can come"
              : `${canCome(window)} of ${total(window)} can come`}
          </Badge>
        </div>
        <Who window={window} nameOf={nameOf} />
        {onFinal && (
          <Button onClick={() => onFinal(slot)}>
            Make final<span className="visually-hidden">: {date}</span>
          </Button>
        )}
      </li>
    );
  };

  return (
    <Card as="section" aria-labelledby="best-dates" className="stack best-dates">
      <h2 id="best-dates" tabIndex={-1}>
        Best dates
      </h2>
      <p>{verdict(ranked, nameOf)}</p>
      {unsaved && <p className="field-hint">Includes your unsaved changes.</p>}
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
