import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

import { createWayForPayCheckout, type WayForPayResult } from "@/lib/payment-create.server";
import { getAuthedUser } from "@/lib/server-supabase";

type Input = { registration_id: string };

export const wayforpayCreate = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => (input ?? {}) as Input)
  .handler(async ({ data: input }): Promise<WayForPayResult> => {
    const authed = await getAuthedUser();
    if (!authed) return { error: "unauthorized" };
    return createWayForPayCheckout({
      userId: authed.user.id,
      registrationId: input.registration_id,
      originHeader: getRequestHeader("Origin") ?? getRequestHeader("Referer") ?? "",
      requestOrigin: getRequestHeader("Origin"),
    });
  });
