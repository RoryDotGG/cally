import { useState } from "react";
import type { Answer, Answers } from "../../shared/contract.ts";
import { rankWindows } from "../../shared/rank.ts";
import { longWindow } from "../lib/dates.ts";
import { ANSWER_WORDS, AnswerGlyph, AnswerMark } from "../ui/Answer.tsx";
import { ButtonLink } from "../ui/Button.tsx";
import { addDays, addMonths, monthOf, today } from "../ui/calendar.ts";
import { MonthGrid } from "../ui/MonthGrid.tsx";
import { Segmented } from "../ui/Segmented.tsx";
import { Card, Page } from "../ui/Surface.tsx";

const BRUSHES = (["free", "maybe", "busy"] as const).map((value) => ({
  value,
  label: ANSWER_WORDS[value],
  icon: <AnswerMark answer={value} />,
}));

// Two weeks next month, so the example never goes out of date.
const month = addMonths(monthOf(today()), 1);
const dates = Array.from({ length: 14 }, (_, index) => addDays(`${month}-08`, index));
const LETTERS: Record<string, Answer> = { f: "free", m: "maybe", b: "busy" };

/** One letter per date: free, maybe, busy, or a dot for not answered. */
const answersFrom = (pattern: string): Answers =>
  Object.fromEntries(
    dates.flatMap((date, index) => {
      const answer = LETTERS[pattern[index] ?? ""];
      return answer ? [[date, answer]] : [];
    }),
  );

const FRIENDS = [
  { id: "Maya", answers: answersFrom("bbffmbbbfffmbb") },
  { id: "Tom", answers: answersFrom("fbbmfbbffbfbbm") },
  { id: "Priya", answers: answersFrom("bfbfbmfbbffbfb") },
];

/** The real calendar and the real ranking, with three made-up friends. */
function Example() {
  const [brush, setBrush] = useState<Answer>("free");
  const [mine, setMine] = useState(() => answersFrom("bbfm..bb......"));

  const people = [...FRIENDS, { id: "You", answers: mine }];
  const [best] = rankWindows({ dates, granularity: "day", duration: null }, people);

  return (
    <Card as="section" className="example" aria-labelledby="example-title">
      <div>
        <h2 id="example-title">Dinner at Maya’s</h2>
        <p className="field-hint">An example. Mark a few days and watch the best date move.</p>
      </div>
      <Segmented label="Mark as" options={BRUSHES} value={brush} onChange={setBrush} />
      <MonthGrid
        month={month}
        label="Your answers"
        day={(date) => {
          if (!dates.includes(date)) return null;
          const look = mine[date] ?? "none";
          return {
            look,
            label: ANSWER_WORDS[look].toLowerCase(),
            children: <AnswerGlyph answer={look} />,
          };
        }}
        onPaint={(date) => setMine((old) => ({ ...old, [date]: brush }))}
      />
      {best && (
        <div className="example-best">
          <p role="status">
            <span className="field-hint">Best date so far</span>
            <strong>{longWindow(best.slots)}</strong>
            <span>
              {best.everyone
                ? "Everyone can come"
                : `${best.free.length + best.maybe.length} of ${people.length} can come`}
            </span>
          </p>
          <ul className="legend" aria-label="Who can come">
            {people.map(({ id, answers }) => {
              const look = answers[best.slots[0] ?? ""] ?? "none";
              return (
                <li key={id}>
                  <AnswerMark answer={look} />
                  {id}
                  <span className="visually-hidden">: {ANSWER_WORDS[look].toLowerCase()}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}

export function HomePage() {
  return (
    <Page headerAction={<ButtonLink href="/new">New event</ButtonLink>}>
      <div className="home">
        <div className="home-pitch">
          <h1>Find the date that works for everyone</h1>
          <p className="lead">
            Offer some dates, send one link to the group chat, and see which day most people can
            make. Nobody has to sign up, including you.
          </p>
          <ButtonLink href="/new" variant="primary">
            Set up an event
          </ButtonLink>
        </div>
        <Example />
      </div>
      <section className="home-notes" aria-labelledby="how">
        <h2 id="how">How it goes</h2>
        <ol>
          <li>
            <h3>You offer dates</h3>
            <p>Whole days, or mornings, afternoons and evenings. A weekend away works too.</p>
          </li>
          <li>
            <h3>Friends mark theirs</h3>
            <p>Free, maybe or busy. They add a name, not an account.</p>
          </li>
          <li>
            <h3>You pick the day</h3>
            <p>Cally ranks the dates and names who would miss out. You make the final call.</p>
          </li>
        </ol>
        <p className="home-privacy">
          Anyone with an event’s link can see its details, names and answers, so share it only with
          the people you are inviting.
        </p>
      </section>
    </Page>
  );
}
