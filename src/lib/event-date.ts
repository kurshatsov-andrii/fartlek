// Registration must never be offered for an event whose date has already passed.
// Dates are stored as ISO "YYYY-MM-DD" strings, so a plain string compare works.
export function isPastDate(dateStr: string | null | undefined, today: string = new Date().toISOString().slice(0, 10)): boolean {
  if (!dateStr) return false;
  return dateStr < today;
}

// Owner rule: a start counts as finished from its own date — the day before the start is
// still a full registration day; on the start day the card moves to "Завершені" and
// registration UI disappears.
export function isCompletedDate(dateStr: string | null | undefined, today: string = new Date().toISOString().slice(0, 10)): boolean {
  if (!dateStr) return false;
  return dateStr <= today;
}

// Owner override: registration may stay open past the event date until a specific
// date (inclusive) — e.g. an online race that keeps collecting entries after its start day.
export function registrationOpenOverride(openUntil: string | null | undefined, today: string = new Date().toISOString().slice(0, 10)): boolean {
  return !!openUntil && openUntil >= today;
}

// Completed/upcoming split: an explicit future override always wins, otherwise a
// start counts as finished from its own date.
export function isEventCompleted(dateStr: string | null | undefined, openUntil: string | null | undefined, today: string = new Date().toISOString().slice(0, 10)): boolean {
  if (registrationOpenOverride(openUntil, today)) return false;
  if (isPastDate(dateStr, today)) return true;
  return isCompletedDate(dateStr, today);
}
