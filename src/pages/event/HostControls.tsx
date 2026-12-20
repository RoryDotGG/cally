import { type SubmitEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type EventDetails, updateEventInput } from "../../../shared/contract.ts";
import type { ApiError } from "../../lib/api.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import { Card, Notice } from "../../ui/Surface.tsx";
import { checkEvent } from "../new/checkEvent.ts";
import { EventFields, type EventFieldsValue } from "../new/EventFields.tsx";
import { ConfirmDialog } from "./ConfirmDialog.tsx";
import type { EventStore } from "./store.ts";

type HostProps = { event: EventDetails; store: EventStore };

export function HostControls({ event, store }: HostProps) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <section aria-labelledby="host-controls" className="stack">
      <h2 id="host-controls">Host controls</h2>
      <Card className="stack">
        <p className="field-hint">Only you can see these. To choose a date, use Best dates.</p>
        <div className="button-row">
          <Button onClick={() => setEditing(true)}>Edit event</Button>
          <Button variant="destructive" onClick={() => setDeleting(true)}>
            Delete event
          </Button>
        </div>
      </Card>
      <Dialog open={editing} onClose={() => setEditing(false)} title="Edit event">
        <EditForm event={event} store={store} onClose={() => setEditing(false)} />
      </Dialog>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete this event?"
        verb="Delete event"
        action={store.deleteEvent}
        focusAfter="event-title"
      >
        <p>The event and everyone's answers are deleted for good. This cannot be undone.</p>
      </ConfirmDialog>
    </section>
  );
}

const FIRST_INVALID = '[aria-invalid="true"], [data-invalid] [data-paint][tabindex="0"]';

/** Mounted each time the dialog opens, so it always starts from what is saved. */
function EditForm({ event, store, onClose }: HostProps & { onClose: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState<EventFieldsValue>(() => ({
    title: event.title,
    description: event.description,
    location: event.location,
    duration: event.duration,
    dates: event.dates,
  }));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const problems = checkEvent(updateEventInput, value, event.granularity);
  const errors = { ...failure?.fields, ...(tried ? problems : {}) };

  const focusFirstError = () => form.current?.querySelector<HTMLElement>(FIRST_INVALID)?.focus();

  async function submit(submitted: SubmitEvent<HTMLFormElement>) {
    submitted.preventDefault();
    if (busy) return;
    flushSync(() => {
      setTried(true);
      setFailure(null);
    });
    if (Object.keys(problems).length > 0) return focusFirstError();
    setBusy(true);
    const problem = await store.update(value);
    if (!problem) return onClose();
    flushSync(() => {
      setBusy(false);
      setFailure(problem);
    });
    focusFirstError();
  }

  return (
    <form ref={form} className="form-stack" noValidate onSubmit={(e) => void submit(e)}>
      <EventFields
        value={value}
        onChange={setValue}
        errors={errors}
        granularity={event.granularity}
      />
      <p className="field-hint">
        Removing a date hides its answers. Adding it back brings them back.
        {event.finalSlot && " Removing the final date reopens the event."}
      </p>
      <Notice tone="alert">{failure && `Not saved. ${failure.message}`}</Notice>
      <div className="dialog-actions">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" busy={busy}>
          Save event
        </Button>
      </div>
    </form>
  );
}
