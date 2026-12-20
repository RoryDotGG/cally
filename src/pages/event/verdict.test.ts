import { describe, expect, it } from "vitest";
import type { Answers } from "../../../shared/contract.ts";
import { rankWindows } from "../../../shared/rank.ts";
import { nameList, verdict } from "./verdict.ts";

const sat = "2027-01-09";
const sun = "2027-01-10";
const say = (people: Record<string, Answers>) =>
  verdict(
    rankWindows(
      { dates: [sat, sun], granularity: "day", duration: null },
      Object.entries(people).map(([id, answers]) => ({ id, answers })),
    ),
    (id) => id,
  );

describe("verdict", () => {
  it.each<[string, Record<string, Answers>, string]>([
    ["no answers", { Ana: {} }, "No answers yet"],
    ["one person", { Ana: { [sat]: "free" } }, "Only one person has answered"],
    ["all busy", { Ana: { [sat]: "busy" }, Bo: {} }, "Nobody can make"],
    [
      "one winner",
      { Ana: { [sat]: "free" }, Bo: { [sat]: "maybe" } },
      "Sat 9 Jan works for everyone.",
    ],
    [
      "several winners",
      { Ana: { [sat]: "free", [sun]: "free" }, Bo: { [sat]: "maybe", [sun]: "free" } },
      "2 dates work for everyone. Sun 10 Jan is the best of them.",
    ],
    [
      "someone missing",
      { Ana: { [sat]: "free" }, Bo: { [sat]: "busy", [sun]: "busy" }, Cy: {} },
      "No date works for everyone yet. Sat 9 Jan comes closest, with Bo busy and Cy yet to answer.",
    ],
    [
      "everyone answered",
      { Ana: { [sat]: "free", [sun]: "busy" }, Bo: { [sat]: "busy", [sun]: "busy" } },
      "No date works for everyone. Sat 9 Jan comes closest, with Bo busy.",
    ],
  ])("%s", (_, people, expected) => {
    expect(say(people).replace(/[\u2068\u2069]/g, "")).toContain(expected);
  });

  it("shortens long lists of names", () => {
    expect(nameList(["A", "B"])).toBe("A and B");
    expect(nameList(["A", "B", "C", "D", "E", "F"])).toBe("A, B, C and 3 others");
  });
});
