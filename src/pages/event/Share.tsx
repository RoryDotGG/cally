import { groupLink, isRemembered, privateLink } from "../../lib/identity.ts";
import { CopyField } from "../../ui/CopyField.tsx";
import { Notice } from "../../ui/Surface.tsx";

type ShareGroupProps = { eventId: string; title: string; isFinal: boolean };

export function ShareGroup({ eventId, title, isFinal }: ShareGroupProps) {
  return (
    <section aria-labelledby="share" className="stack">
      <h2 id="share" tabIndex={-1}>
        {isFinal ? "Share the date" : "Invite friends"}
      </h2>
      <CopyField
        kind="group"
        label="Group link"
        description={
          isFinal
            ? "For your friends. Anyone with it can see the event."
            : "For your friends. Anyone with it can see the event and join."
        }
        url={groupLink(eventId)}
        shareTitle={title}
      />
    </section>
  );
}

type ShareSelfProps = { eventId: string; token: string; isHost: boolean };

export function ShareSelf({ eventId, token, isHost }: ShareSelfProps) {
  return (
    <section aria-labelledby="share-self" className="stack">
      <h2 id="share-self">Your way back in</h2>
      {!isRemembered(eventId) && (
        <Notice>This browser will forget you when you close this page. Keep a copy of this.</Notice>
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
    </section>
  );
}
