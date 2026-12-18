import { z } from "zod/v4";

/** Which catalog a start comes from; saved starts on the site use the same source and id pair. */
export const StartSource = z.enum(["event", "start", "calendar"]);

export const StartSummary = z.object({
  source: StartSource,
  id: z.uuid(),
  title: z.string(),
  date: z.iso.date(),
  location: z.string().nullable(),
  city: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  distances: z.string(),
  organizer: z.string().nullable(),
  category: z.string().nullable(),
  imageUrl: z.string().nullable(),
});

export const StartDetail = StartSummary.extend({
  time: z.string().nullable(),
  description: z.string().nullable(),
  posterUrl: z.string().nullable(),
  isPaid: z.boolean().nullable(),
  registration: z.enum(["open", "expected", "closed", "cancelled", "unknown"]),
  registrationOpensOn: z.iso.date().nullable(),
  canRegister: z.boolean(),
  registerUrl: z.string().nullable(),
  siteUrl: z.string().nullable(),
  options: z.array(z.object({ name: z.string(), price: z.number().nullable() })),
});

export type StartSummaryData = z.input<typeof StartSummary>;
export type StartDetailData = z.input<typeof StartDetail>;
