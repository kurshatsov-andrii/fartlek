import { createServerFn } from "@tanstack/react-start";

import { createLiqPayCheckout, type LiqPayResult } from "@/lib/payment-create.server";
import { getAuthedUser, getClientOrigin } from "@/lib/server-supabase";

type Input = { registration_id: string };

export const liqpayCreate = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => (input ?? {}) as Input)
  .handler(async ({ data: input }): Promise<LiqPayResult> => {
    const authed = await getAuthedUser();
    if (!authed) return { error: "unauthorized" };
    return createLiqPayCheckout({ userId: authed.user.id, registrationId: input.registration_id, clientOrigin: getClientOrigin() });
  });
