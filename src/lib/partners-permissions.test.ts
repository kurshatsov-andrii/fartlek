import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const chain = { middleware: () => chain, inputValidator: () => chain, handler: (handler: unknown) => handler };
  return chain;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
import { assertPartnerAdmin } from "./partners.functions";

describe("administrator-only partner management", () => {
  it("allows an administrator only after checking the authenticated identity", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await assertPartnerAdmin({ rpc } as unknown as Pick<SupabaseClient<Database>, "rpc">, "authenticated-user");
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "authenticated-user", _role: "admin" });
  });
  it("rejects a participant or organizer", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    await expect(assertPartnerAdmin({ rpc } as unknown as Pick<SupabaseClient<Database>, "rpc">, "participant")).rejects.toThrow("лише адміністратор");
  });
  it("does not allow access when the role check fails", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: { message: "offline" } });
    await expect(assertPartnerAdmin({ rpc } as unknown as Pick<SupabaseClient<Database>, "rpc">, "user")).rejects.toThrow("лише адміністратор");
  });
});