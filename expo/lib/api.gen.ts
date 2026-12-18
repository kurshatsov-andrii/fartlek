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
