import { type KeyboardEvent, type SubmitEvent, useEffect, useRef, useState } from "react";
import { type Answer, LIMITS, participantName, type SlotKey } from "../../../shared/contract.ts";
import { ANSWER_WORDS, AnswerGlyph, AnswerMark } from "../../ui/Answer.tsx";
import { Button } from "../../ui/Button.tsx";
import { Field, TextInput } from "../../ui/Field.tsx";
import { Segmented } from "../../ui/Segmented.tsx";
import { Card, Notice } from "../../ui/Surface.tsx";
import { applyChanges, findMe } from "./draft.ts";
import { SlotGrid, slotsOf } from "./SlotGrid.tsx";
import type { EventState, EventStore } from "./store.ts";

type Brush = Answer | "clear";

const BRUSHES = [
  { value: "free", label: "Free", icon: <AnswerMark answer="free" /> },
  { value: "maybe", label: "Maybe", icon: <AnswerMark answer="maybe" /> },
  { value: "busy", label: "Busy", icon: <AnswerMark answer="busy" /> },
  { value: "clear", label: "Clear", icon: <AnswerMark answer="none" /> },
] as const;

type MyAnswersProps = {
  state: EventState & { loaded: NonNullable<EventState["loaded"]> };
  store: EventStore;
  slots: SlotKey[];
  dirty: boolean;
};

export function MyAnswers({ state, store, slots, dirty }: MyAnswersProps) {
  const { draft, problem, busy } = state;
  const { view } = state.loaded;
  const { event } = view;
  const me = findMe(view);
  const [brush, setBrush] = useState<Brush>("free");
  const [missingName, setMissingName] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const name = draft.name ?? me?.name ?? "";
  const answers = applyChanges(me?.answers ?? {}, draft.changes);
  const value = brush === "clear" ? null : brush;
  const aboutName = problem && (problem.code === "name_taken" || "name" in problem.fields);
  const nameError = missingName
    ? "Enter your name so the others know who you are."
    : aboutName
      ? (problem.fields["name"] ?? problem.message)
      : undefined;

  // However the name came to be refused, put the person where they can fix it.
  useEffect(() => {
    if (nameError) nameInput.current?.focus();
  }, [nameError, problem]);

  const unanswered = !me && Object.keys(answers).length === 0;

  /** The keyboard's Done key should not join with nothing marked: go on to the calendar instead. */
  function handleNameKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || !unanswered || !name.trim()) return;
    event.preventDefault();
    const grid = event.currentTarget.form?.querySelector('[role="grid"]');
    grid?.querySelector<HTMLElement>('[data-paint][tabindex="0"]')?.focus();
  }

  async function handleSubmit(submit: SubmitEvent<HTMLFormElement>) {
    submit.preventDefault();
    if (!participantName.safeParse(name).success) {
      setMissingName(true);
      nameInput.current?.focus();
      return;
    }
    const unsaved = await store.save();
    // The Save button goes once there is nothing to save, and must not take the focus with it.
    if (!unsaved && document.activeElement === document.body) {
      heading.current?.focus({ preventScroll: true });
    }
  }

  return (
    <Card as="section" aria-labelledby="my-answers">
      <form className="stack" onSubmit={(submit) => void handleSubmit(submit)} noValidate>
        <h2 id="my-answers" tabIndex={-1} ref={heading}>
          {me ? "Your availability" : "When can you make it?"}
        </h2>
        <Field label="Your name" error={nameError}>
          {(control) => (
            <TextInput
              {...control}
              ref={nameInput}
              value={name}
              maxLength={LIMITS.name}
              autoComplete="given-name"
              enterKeyHint={unanswered ? "next" : "done"}
              onKeyDown={handleNameKey}
              onChange={(change) => {
                setMissingName(false);
                store.setName(change.target.value);
              }}
            />
          )}
        </Field>
        <div className="brush">
          <Segmented label="Mark as" options={BRUSHES} value={brush} onChange={setBrush} />
          <div className="brush-help">
            <p className="field-hint">
              {event.granularity === "parts"
                ? "Tap or drag sideways over the times. Tap a day to set all of it."
                : "Tap days, or drag sideways over several."}
            </p>
            <Button onClick={() => store.paint(slots, value)}>
              {value ? `Mark all ${value}` : "Clear all"}
            </Button>
          </div>
        </div>
        <SlotGrid
          event={event}
          label="Your availability"
          onPaint={(key) => store.paint(slotsOf(event, key), value)}
          slot={(key) => {
            const look = answers[key] ?? "none";
            return {
              look,
              label: look === "none" ? "not answered" : ANSWER_WORDS[look].toLowerCase(),
              children: <AnswerGlyph answer={look} />,
            };
          }}
        />
        <div
          className="save-bar"
          data-pinned={dirty || undefined}
          data-joined={me ? true : undefined}
        >
          <div className="save-bar-inner">
            <Notice tone="alert">{problem && !aboutName && problem.message}</Notice>
            {(dirty || !me) && (
              <div className="save-bar-row">
                {dirty && <p className="save-bar-state">Unsaved changes</p>}
                <Button type="submit" variant="primary" busy={busy}>
                  Save
                </Button>
              </div>
            )}
          </div>
        </div>
      </form>
    </Card>
  );
}
