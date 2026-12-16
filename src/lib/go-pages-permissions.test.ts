import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const chain = { middleware: () => chain, inputValidator: () => chain, handler: (handler: unknown) => handler };
  return chain;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
import { assertGoAdmin } from "./go-pages.functions";

type Client = Pick<SupabaseClient<Database>, "rpc">;
describe("administrator-only editing of NGO pages", () => {
  it("allows an administrator after checking the signed-in identity", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await assertGoAdmin({ rpc } as unknown as Client, "signed-in-user");
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "signed-in-user", _role: "admin" });
  });
  it("rejects a participant or organizer", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    await expect(assertGoAdmin({ rpc } as unknown as Client, "organizer")).rejects.toThrow("лише адміністратор");
  });
  it("rejects when the role check fails", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: { message: "offline" } });
    await expect(assertGoAdmin({ rpc } as unknown as Client, "user")).rejects.toThrow("лише адміністратор");
  });
});
