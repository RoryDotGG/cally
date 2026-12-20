import type { RankedWindow } from "../../../shared/rank.ts";
import { shortWindow } from "../../lib/dates.ts";

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });
/** Past this many names a sentence stops being readable. */
const MAX_NAMED = 4;

export function nameList(names: string[]): string {
  if (names.length <= MAX_NAMED) return list.format(names);
  return list.format([...names.slice(0, MAX_NAMED - 1), `${names.length - MAX_NAMED + 1} others`]);
}

/** Keeps a name's text direction to itself when it is put into a sentence. */
export const isolate = (name: string) => `\u2068${name}\u2069`;

/** The state of play in one or two plain sentences, for the top of the ranking. */
export function verdict(ranked: RankedWindow[], nameOf: (id: string) => string): string {
  const best = ranked[0];
  if (!best) return "The length of this plan does not fit the dates on offer.";
  const people = best.free.length + best.maybe.length + best.busy.length + best.unanswered.length;
  if (best.free.length + best.maybe.length === 0) {
    const anyBusy = ranked.some((window) => window.busy.length > 0);
    return anyBusy
      ? "Nobody can make any of these dates yet."
      : "No answers yet. The best dates show here as people reply.";
  }
  if (people === 1)
    return "Only one person has answered so far. Share the group link to hear more.";

  const date = shortWindow(best.slots);
  if (best.everyone) {
    const count = ranked.filter((window) => window.everyone).length;
    return count === 1
      ? `${date} works for everyone.`
      : `${count} dates work for everyone. ${date} is the best of them.`;
  }
  const named = (id: string) => isolate(nameOf(id));
  const missing = [
    best.busy.length > 0 && `${nameList(best.busy.map(named))} busy`,
    best.unanswered.length > 0 && `${nameList(best.unanswered.map(named))} yet to answer`,
  ].filter((part) => part !== false);
  const opening = ranked.some((window) => window.unanswered.length > 0)
    ? "No date works for everyone yet."
    : "No date works for everyone.";
  return `${opening} ${date} comes closest, with ${missing.join(" and ")}.`;
}
