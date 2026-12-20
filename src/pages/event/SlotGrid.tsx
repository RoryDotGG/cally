import { PARTS, type EventDetails, type SlotKey } from "../../../shared/contract.ts";
import { monthOf } from "../../ui/calendar.ts";
import { type GridDay, MonthGrid } from "../../ui/MonthGrid.tsx";
import type { OnPaint } from "../../ui/useDragPaint.ts";
import { PartsGrid } from "./PartsGrid.tsx";

type SlotGridProps = {
  event: Pick<EventDetails, "dates" | "granularity">;
  /** What the grid is for, such as "Your availability". */
  label: string;
  slot: (key: SlotKey) => GridDay;
  /** In a grid of day parts the key is a bare date when the whole day was chosen. */
  onPaint: OnPaint;
  /** Let a tap on the day set all of its parts. */
  wholeDays?: boolean;
};

/** Every slot on offer: month calendars for whole days, or a table of days against their parts. */
export function SlotGrid({ event, label, slot, onPaint, wholeDays = false }: SlotGridProps) {
  if (event.granularity === "parts") {
    return (
      <PartsGrid
        dates={event.dates}
        label={label}
        slot={slot}
        onPaint={onPaint}
        wholeDays={wholeDays}
      />
    );
  }
  const offered = new Set(event.dates);
  const months = [...new Set(event.dates.map(monthOf))];
  return (
    <div className="months">
      {months.map((month) => (
        <MonthGrid
          key={month}
          month={month}
          label={label}
          day={(date) => (offered.has(date) ? slot(date) : null)}
          onPaint={onPaint}
        />
      ))}
    </div>
  );
}

/** The slots a grid key stands for: itself, or all the parts of a whole day. */
export function slotsOf(event: Pick<EventDetails, "granularity">, key: string): SlotKey[] {
  if (event.granularity === "day" || key.includes("/")) return [key];
  return PARTS.map((part) => `${key}/${part}`);
}
