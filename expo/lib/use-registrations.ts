import { getAccount, listRegistrations, type GetAccountOutput, type ListRegistrationsOutput } from "@/lib/api.gen";
import { createSessionStore } from "@/lib/session-store";

export type Registration = ListRegistrationsOutput["registrations"][number];
interface Cabinet {
  account: GetAccountOutput | null;
  registrations: Registration[];
}

const store = createSessionStore<Cabinet>("cabinet", { account: null, registrations: [] }, async () => {
  const [account, { registrations }] = await Promise.all([getAccount(), listRegistrations()]);
  return { account, registrations };
});

/** The signed-in person's name and registrations; tickets stay readable without a connection once loaded. */
export function useCabinet() {
  const { data, status, signedIn, reload } = store.useStore();
  return { ...data, status, signedIn, reload };
}
