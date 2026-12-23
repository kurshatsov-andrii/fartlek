import { z } from "zod/v4";

/** What the phone needs to offer registration for one platform event to the signed-in person. */
export const RegistrationOptions = z.object({
  eventId: z.uuid(),
  title: z.string(),
  date: z.iso.date(),
  /** Whether the event takes entries right now, by the same rule as the site's button. */
  open: z.boolean(),
  eventFull: z.boolean(),
  /** Name, birth date, gender and city are filled in; the site asks for them before a first registration. */
  profileComplete: z.boolean(),
  profileUrl: z.string(),
  eventUrl: z.string(),
  hasPromoCodes: z.boolean(),
  distances: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      /** In hryvnias; 0 when taking part is free. */
      price: z.number(),
      spotsLeft: z.number().nullable(),
      /** Relay teams are entered on the site. */
      siteOnly: z.boolean(),
    }),
  ),
  participants: z.array(z.object({ id: z.uuid(), name: z.string(), isSelf: z.boolean(), registeredDistanceIds: z.array(z.uuid()) })),
  /** The consent every participant signs before registering, with the emergency contact from their last one. */
  consent: z.object({
    title: z.string(),
    intro: z.string(),
    clauses: z.array(z.object({ title: z.string(), text: z.string() })),
    emergencyName: z.string(),
    emergencyPhone: z.string(),
  }),
});

export const RegisterInput = z.object({
  id: z.uuid(),
  distanceId: z.uuid(),
  participantId: z.uuid(),
  promoCode: z.string().trim().max(64).optional(),
  /** Signed on the phone before the entry is made, for free and paid events alike. */
  consent: z.object({
    accepted: z.literal(true),
    emergencyName: z.string().trim().min(1).max(120),
    emergencyPhone: z.string().trim().min(1).max(40),
  }),
});

export type RegisterInputData = z.output<typeof RegisterInput>;

export const RegisterResult = z.object({ registrationId: z.uuid(), needsPayment: z.boolean(), promoApplied: z.boolean() });

export const PromoCheck = z.object({ valid: z.boolean(), discount: z.number(), finalPrice: z.number() });

export const PaymentLink = z.object({
  url: z.string(),
  /** True when the organizer takes payment by their own link and confirms it by hand. */
  manual: z.boolean(),
});

export type RegistrationOptionsData = z.input<typeof RegistrationOptions>;
