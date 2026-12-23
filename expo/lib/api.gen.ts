// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CheckPromoCodeInput {
  id: string;
  distanceId: string;
  code: string;
}
export interface CheckPromoCodeOutput {
  valid: boolean;
  discount: number;
  finalPrice: number;
}
/** What a promo code takes off the price of one distance for the signed-in person. */
export function checkPromoCode(input: CheckPromoCodeInput): Promise<CheckPromoCodeOutput> {
  const { id, ...rest } = input;
  return api.post<CheckPromoCodeOutput>(`/api/public/events/${encodeURIComponent(String(id))}/promo`, rest);
}

export interface GetAccountOutput {
  email: string | null;
  fullName: string | null;
}
/** The signed-in person's name and email. */
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/account`);
}

export interface GetRegistrationOptionsInput {
  id: string;
}
export interface GetRegistrationOptionsOutput {
  eventId: string;
  title: string;
  date: string;
  open: boolean;
  eventFull: boolean;
  profileComplete: boolean;
  profileUrl: string;
  eventUrl: string;
  hasPromoCodes: boolean;
  distances: {
    id: string;
    name: string;
    price: number;
    spotsLeft: number | null;
    siteOnly: boolean;
  }[];
  participants: {
    id: string;
    name: string;
    isSelf: boolean;
    registeredDistanceIds: string[];
  }[];
  consent: {
    title: string;
    intro: string;
    clauses: {
      title: string;
      text: string;
    }[];
    emergencyName: string;
    emergencyPhone: string;
  };
}
/** Distances, participants and prices the signed-in person can register with for one event. */
export function getRegistrationOptions(input: GetRegistrationOptionsInput): Promise<GetRegistrationOptionsOutput> {
  const { id, ...rest } = input;
  return api.get<GetRegistrationOptionsOutput>(`/api/public/events/${encodeURIComponent(String(id))}/registration` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetSiteLinksOutput {
  accountUrl: string;
  privacyUrl: string;
}
/** The site pages the app sends people to: the account page and the privacy policy. */
export function getSiteLinks(): Promise<GetSiteLinksOutput> {
  return api.get<GetSiteLinksOutput>(`/api/public/site-links`);
}

export interface GetStartInput {
  source: "event" | "start" | "calendar";
  id: string;
}
export interface GetStartOutput {
  source: "event" | "start" | "calendar" | "__unknown__";
  id: string;
  title: string;
  date: string;
  location: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  distances: string;
  organizer: string | null;
  category: string | null;
  imageUrl: string | null;
  time: string | null;
  description: string | null;
  posterUrl: string | null;
  isPaid: boolean | null;
  registration: "open" | "expected" | "closed" | "cancelled" | "unknown" | "__unknown__";
  registrationOpensOn: string | null;
  canRegister: boolean;
  registerUrl: string | null;
  siteUrl: string | null;
  options: {
    name: string;
    price: number | null;
  }[];
}
/** One published start with its registration state and links. */
export function getStart(input: GetStartInput): Promise<GetStartOutput> {
  const { source, id, ...rest } = input;
  return api.get<GetStartOutput>(`/api/public/starts/${encodeURIComponent(String(source))}/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"source":{"enum":["event","start","calendar"]},"registration":{"enum":["open","expected","closed","cancelled","unknown"]}}}) as GetStartOutput);
}

export interface ListRegistrationsOutput {
  registrations: {
    id: string;
    eventId: string;
    title: string;
    date: string;
    time: string | null;
    location: string | null;
    distance: string;
    bibNumber: number | null;
    status: "pending" | "paid" | "failed" | "refunded" | "free" | "__unknown__";
    participant: string | null;
    teamName: string | null;
    imageUrl: string | null;
    qrPayload: string;
    ticketUrl: string;
  }[];
}
/** The signed-in person's registrations with their tickets. */
export function listRegistrations(): Promise<ListRegistrationsOutput> {
  return api.get<ListRegistrationsOutput>(`/api/public/registrations`).then((data) => _knownEnums(data, {"props":{"registrations":{"items":{"props":{"status":{"enum":["pending","paid","failed","refunded","free"]}}}}}}) as ListRegistrationsOutput);
}

export interface ListSavedStartsOutput {
  starts: {
    source: "event" | "start" | "calendar" | "__unknown__";
    id: string;
    title: string;
    date: string;
    location: string | null;
    city: string | null;
    lat: number | null;
    lng: number | null;
    distances: string;
    organizer: string | null;
    category: string | null;
    imageUrl: string | null;
  }[];
}
/** The signed-in person's saved starts, the same ones as on the site. */
export function listSavedStarts(): Promise<ListSavedStartsOutput> {
  return api.get<ListSavedStartsOutput>(`/api/public/saved-starts`).then((data) => _knownEnums(data, {"props":{"starts":{"items":{"props":{"source":{"enum":["event","start","calendar"]}}}}}}) as ListSavedStartsOutput);
}

export interface ListStartsOutput {
  starts: {
    source: "event" | "start" | "calendar" | "__unknown__";
    id: string;
    title: string;
    date: string;
    location: string | null;
    city: string | null;
    lat: number | null;
    lng: number | null;
    distances: string;
    organizer: string | null;
    category: string | null;
    imageUrl: string | null;
  }[];
}
/** Upcoming starts from the public calendar, earliest first. */
export function listStarts(): Promise<ListStartsOutput> {
  return api.get<ListStartsOutput>(`/api/public/starts`).then((data) => _knownEnums(data, {"props":{"starts":{"items":{"props":{"source":{"enum":["event","start","calendar"]}}}}}}) as ListStartsOutput);
}

export interface RegisterForEventInput {
  id: string;
  distanceId: string;
  participantId: string;
  promoCode?: string;
  consent: {
    accepted: true;
    emergencyName: string;
    emergencyPhone: string;
  };
}
export interface RegisterForEventOutput {
  registrationId: string;
  needsPayment: boolean;
  promoApplied: boolean;
}
/** Registers one of the signed-in person's participants for a distance of an event. */
export function registerForEvent(input: RegisterForEventInput): Promise<RegisterForEventOutput> {
  const { id, ...rest } = input;
  return api.post<RegisterForEventOutput>(`/api/public/events/${encodeURIComponent(String(id))}/registration`, rest);
}

export interface RemoveSavedStartInput {
  source: "event" | "start" | "calendar";
  id: string;
}
export interface RemoveSavedStartOutput {
  saved: boolean;
}
/** Removes one start from the signed-in person's saved starts. */
export function removeSavedStart(input: RemoveSavedStartInput): Promise<RemoveSavedStartOutput> {
  const { source, id, ...rest } = input;
  return api.delete<RemoveSavedStartOutput>(`/api/public/saved-starts/${encodeURIComponent(String(source))}/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface SaveStartInput {
  source: "event" | "start" | "calendar";
  id: string;
}
export interface SaveStartOutput {
  saved: boolean;
}
/** Saves one published start for the signed-in person. */
export function saveStart(input: SaveStartInput): Promise<SaveStartOutput> {
  return api.post<SaveStartOutput>(`/api/public/saved-starts`, input);
}

export interface StartPaymentInput {
  id: string;
}
export interface StartPaymentOutput {
  url: string;
  manual: boolean;
}
/** Opens payment for the signed-in person's own unpaid registration. */
export function startPayment(input: StartPaymentInput): Promise<StartPaymentOutput> {
  const { id, ...rest } = input;
  return api.post<StartPaymentOutput>(`/api/public/registrations/${encodeURIComponent(String(id))}/payment`, rest);
}
