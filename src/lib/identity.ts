import type { Joined } from "../../shared/contract.ts";

/** Holds tokens for this visit only, when the browser will not store them. */
const memory = new Map<string, string>();

const currentKey = (eventId: string) => `cally:${eventId}`;
/** The token a private link displaced, kept until the API accepts the link's token. */
const previousKey = (eventId: string) => `cally:${eventId}:previous`;

function read(key: string): string | null {
  const held = memory.get(key);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

function remove(key: string): void {
  memory.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing was stored.
  }
}

export const groupLink = (eventId: string) => `${location.origin}/e/${eventId}`;

export const privateLink = (eventId: string, token: string) => `${groupLink(eventId)}#key=${token}`;

export const getToken = (eventId: string) => read(currentKey(eventId));

/** False when the token will be lost with this page, so the private link is the only way back. */
export const isRemembered = (eventId: string) => !memory.has(currentKey(eventId));

export function saveToken(eventId: string, token: string): void {
  write(currentKey(eventId), token);
  remove(previousKey(eventId));
}

/**
 * Store the token for an event just created and return where to send the host. Without storage the
 * token has to travel in the link, or the next page load would lose it.
 */
export function rememberCreated({ eventId, token }: Joined): string {
  saveToken(eventId, token);
  return isRemembered(eventId) ? groupLink(eventId) : privateLink(eventId, token);
}

/**
 * If the address is a private link, take its token and leave the safe group link in the address bar.
 * The token it replaces is set aside, so a broken or malicious link cannot lock someone out.
 * Returns whether there was a new token to take.
 */
export function takeTokenFromAddress(eventId: string): boolean {
  if (!location.hash.startsWith("#key=")) return false;
  const token = location.hash.slice("#key=".length);
  history.replaceState(history.state, "", location.pathname + location.search);
  if (!/^[\w-]{16,200}$/.test(token)) return false;
  const current = getToken(eventId);
  if (current === token) return false;
  if (current) write(previousKey(eventId), current);
  write(currentKey(eventId), token);
  return true;
}

/** The API recognised the token, so whatever it replaced is no longer needed. */
export const acceptToken = (eventId: string) => remove(previousKey(eventId));

/** Drop a token the API rejected. Returns the token to try instead, if there is one. */
export function rejectToken(eventId: string, token: string): string | null {
  const current = getToken(eventId);
  // Another tab has already moved on to a different token.
  if (current !== token) return current;
  const previous = read(previousKey(eventId));
  remove(previousKey(eventId));
  if (previous) write(currentKey(eventId), previous);
  else remove(currentKey(eventId));
  return previous;
}

/** Forget this browser's identity, after leaving or deleting an event. */
export function forgetToken(eventId: string): void {
  remove(currentKey(eventId));
  remove(previousKey(eventId));
}
