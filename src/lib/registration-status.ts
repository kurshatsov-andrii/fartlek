import { isEventCompleted, registrationOpenOverride } from "./event-date";

export type RegistrationState =
  | "open"
  | "expected"
  | "closed"
  | "cancelled"
  | "unknown";

export const REGISTRATION_STATES = ["open", "expected", "closed", "cancelled"] as const;

export interface RegistrationInfo {
  state: RegistrationState;
  opensOn: string | null;
  sourceUrl: string | null;
  /** Set when the source is the organizer's own page on Fartlek. */
  sourceLabel: string | null;
  checkedOn: string | null;
  /** Owner override: registration stays open until this date (inclusive). */
  openUntil?: string | null;
}

export interface RegistrationInput {
  /** Status confirmed by an admin; null when nobody has verified it. */
  explicit?: string | null;
  opensOn?: string | null;
  cancelled?: boolean;
  closed?: boolean;
  /** Platform events accept registration by default; external starts do not. */
  defaultOpen?: boolean;
  /** Owner override: keep registration open until this date (inclusive). */
  openUntil?: string | null;
  date: string | null;
  today: string;
}

export function deriveRegistrationState(i: RegistrationInput): RegistrationState {
  if (i.cancelled || i.explicit === "cancelled") return "cancelled";
  if (i.closed || i.explicit === "closed") return "closed";
  // Owner override: registration stays open until the confirmed date, even after the event date.
  if (registrationOpenOverride(i.openUntil, i.today)) return "open";
  if (i.date && i.date < i.today) return "closed";
  if (i.opensOn && i.opensOn > i.today) return "expected";
  if (i.explicit === "expected") return i.opensOn ? "open" : "expected";
  if (i.explicit === "open") return "open";
  return i.defaultOpen ? "open" : "unknown";
}

export function registrationLabel(state: RegistrationState, uk = true): string {
  const labels: Record<RegistrationState, [string, string]> = {
    open: ["Відкрита", "Open"],
    expected: ["Очікується", "Expected"],
    closed: ["Закрита", "Closed"],
    cancelled: ["Скасовано", "Cancelled"],
    unknown: ["Не зазначено", "Not specified"],
  };
  return labels[state][uk ? 0 : 1];
}

export function sourceHost(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Listing cards must not offer registration once it is closed or cancelled; a past event date counts as closed,
 *  and per the owner rule a start is finished from its own date (the day before is still open) — unless the owner kept
 *  registration open until a later date (openUntil). */
export function canShowRegisterButton(input: RegistrationInput): boolean {
  const state = deriveRegistrationState(input);
  if (state === "closed" || state === "cancelled") return false;
  if (input.date && isEventCompleted(input.date, input.openUntil, input.today)) return false;
  return true;
}

/** Whether an entry can be made right now: only a registration that is actually open, never one that is
 *  only announced ("expected"), closed, cancelled or unconfirmed. The site's form and the phone app both use it. */
export function acceptsRegistration(input: RegistrationInput): boolean {
  if (deriveRegistrationState(input) !== "open") return false;
  return !(input.date && isEventCompleted(input.date, input.openUntil, input.today));
}
