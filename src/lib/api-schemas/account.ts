import { z } from "zod/v4";

/** One of the signed-in person's registrations, with what their ticket shows. */
export const Registration = z.object({
  id: z.uuid(),
  eventId: z.uuid(),
  title: z.string(),
  date: z.iso.date(),
  time: z.string().nullable(),
  location: z.string().nullable(),
  distance: z.string(),
  bibNumber: z.number().nullable(),
  status: z.enum(["pending", "paid", "failed", "refunded", "free"]),
  participant: z.string().nullable(),
  teamName: z.string().nullable(),
  imageUrl: z.string().nullable(),
  /** The text the ticket's QR code carries, the same as on the site's ticket. */
  qrPayload: z.string(),
  ticketUrl: z.string(),
});

export const Account = z.object({ email: z.string().nullable(), fullName: z.string().nullable() });

export const SiteLinks = z.object({ accountUrl: z.string(), privacyUrl: z.string() });

export type RegistrationData = z.input<typeof Registration>;
