import { groupLink, isRemembered, privateLink } from "../../lib/identity.ts";
import { CopyField } from "../../ui/CopyField.tsx";
import { Notice } from "../../ui/Surface.tsx";

type ShareProps = { eventId: string; title: string; token: string | null; isHost: boolean };

export function Share({ eventId, title, token, isHost }: ShareProps) {
  return (
    <section aria-labelledby="share" className="stack">
      <h2 id="share" tabIndex={-1}>
        Share
      </h2>
      <CopyField
        kind="group"
        label="Group link"
        description="For your friends. Anyone with it can see the event and join."
        url={groupLink(eventId)}
        shareTitle={title}
      />
      {token && (
        <>
          {!isRemembered(eventId) && (
            <Notice>
              This browser is not letting Cally remember you. Your private link is the only way back
              after you close this page, so keep a copy.
            </Notice>
          )}
          <CopyField
            kind="private"
            label="Private link"
            description={
              isHost
                ? "Only for you. Opens this event as you on another device, with control of it."
                : "Only for you. Opens this event as you on another device. Do not share it."
            }
            url={privateLink(eventId, token)}
          />
        </>
      )}
    </section>
  );
}
