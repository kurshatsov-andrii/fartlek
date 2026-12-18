// Pure helpers for the cabinet: which registrations are still ahead and what their payment state is called.
export interface RegistrationLike {
  date: string;
  status: string;
}

/** Upcoming registrations soonest first, then finished ones newest first. A start on today's date is still ahead. */
export function splitRegistrations<T extends RegistrationLike>(registrations: T[], today: string) {
  const upcoming = registrations.filter((r) => r.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = registrations.filter((r) => r.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return { upcoming, past };
}

const STATUS: Record<string, string> = {
  paid: "Оплачено",
  free: "Безкоштовна участь",
  pending: "Очікує оплати",
  failed: "Оплата не пройшла",
  refunded: "Кошти повернено",
};

/** A state the app does not know yet gets a neutral name rather than a guess. */
export const paymentLabel = (status: string) => STATUS[status] ?? "Стан оплати — на сайті";

/** Only an unpaid registration still needs something from the person. */
export const needsPayment = (status: string) => status === "pending" || status === "failed";

/** The person's entries for one event; a refunded entry no longer counts, so they can enter again. */
export const entriesForEvent = <T extends { eventId: string; status: string }>(registrations: T[], eventId: string) =>
  registrations.filter((r) => r.eventId === eventId && r.status !== "refunded");
