// Pure helpers for registering for an event in the app.
export interface DistanceChoice {
  id: string;
  price: number;
  spotsLeft: number | null;
  siteOnly: boolean;
}

/** A distance can be picked in the app while it has room and is not a relay. */
export const canPick = (d: DistanceChoice) => !d.siteOnly && d.spotsLeft !== 0;

/** The distance chosen before the person touches anything: the first one they can take. */
export const firstPickable = <T extends DistanceChoice>(distances: T[]): T | undefined => distances.find(canPick);

/** What is left to pay after a promo code; a discount never makes the price negative. */
export const amountDue = (price: number, discount: number) => Math.max(Math.round((price - discount) * 100) / 100, 0);

export const money = (value: number) => `${Number.isInteger(value) ? value : value.toFixed(2)} грн`;

/** The consent is signed once it was opened and accepted and an emergency contact is given. */
export const consentSigned = (c: { accepted: boolean; emergencyName: string; emergencyPhone: string }) =>
  c.accepted && Boolean(c.emergencyName.trim()) && Boolean(c.emergencyPhone.trim());

const PROBLEMS: Record<string, string> = {
  CONSENT_REQUIRED: "Спершу відкрийте й підпишіть Згоду на участь",
  REGISTRATION_CLOSED: "Реєстрацію на цю подію вже закрито",
  PROFILE_INCOMPLETE: "Спершу заповніть профіль: імʼя, дату народження, стать і місто",
  ALREADY_REGISTERED: "Цього учасника вже зареєстровано на цю дистанцію",
  DISTANCE_FULL: "На цій дистанції вже немає вільних місць",
  EVENT_FULL: "На цій події вже немає вільних місць",
  ALREADY_PAID: "Цю реєстрацію вже оплачено",
  PAYMENT_UNAVAILABLE: "Організатор ще не налаштував оплату для цієї події",
  PAYMENT_FAILED: "Не вдалося відкрити оплату. Спробуйте ще раз із квитка",
};

/** A plain sentence for what the server refused; anything else is a connection or server fault. */
export function problemText(error: unknown, fallback: string): string {
  const code = (error as { body?: { error?: unknown } } | null)?.body?.error;
  return (typeof code === "string" && PROBLEMS[code]) || fallback;
}
