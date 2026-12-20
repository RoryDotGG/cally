import { useRef, useState } from "react";
import { Button } from "./Button.tsx";
import { TextInput } from "./Field.tsx";
import { KeyIcon, PeopleIcon } from "./icons.tsx";
import { Card } from "./Surface.tsx";

type CopyFieldProps = {
  /** `group` is for friends and can be shared. `private` can only be copied. */
  kind: "group" | "private";
  label: string;
  description: string;
  url: string;
  /** Title passed to the share sheet. */
  shareTitle?: string;
};

export function CopyField({ kind, label, description, url, shareTitle = "" }: CopyFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const canShare = kind === "group" && typeof navigator.share === "function";

  async function copy() {
    setMessage("");
    try {
      await navigator.clipboard.writeText(url);
      setMessage(kind === "private" ? "Private link copied. Keep it to yourself." : "Link copied.");
    } catch {
      setMessage("Your browser blocked copying. Select the link above and copy it.");
      input.current?.select();
    }
  }

  async function share() {
    try {
      await navigator.share({ title: shareTitle, url });
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copy();
    }
  }

  return (
    <Card className="copy-field" tone={kind === "private" ? "muted" : "plain"}>
      <div>
        <p className="copy-field-title">
          {kind === "private" ? <KeyIcon /> : <PeopleIcon />}
          {label}
        </p>
        <p className="field-hint">{description}</p>
      </div>
      <div className="copy-field-row">
        <TextInput
          ref={input}
          readOnly
          aria-label={label}
          value={url}
          onFocus={(event) => event.currentTarget.select()}
        />
        {canShare && (
          <Button variant="primary" onClick={() => void share()}>
            Share
          </Button>
        )}
        <Button
          variant={kind === "group" && !canShare ? "primary" : "secondary"}
          onClick={() => void copy()}
        >
          {kind === "private" ? "Copy private link" : "Copy link"}
        </Button>
      </div>
      <p className="field-hint" role="status">
        {message}
      </p>
    </Card>
  );
}
