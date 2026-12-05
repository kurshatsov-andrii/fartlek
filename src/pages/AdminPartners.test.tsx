// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { emptyPartner, type PartnerRecord, type PartnerSave } from "@/lib/partner-model";
import AdminPartners from "./AdminPartners";

const mocks = vi.hoisted(() => ({ save: vi.fn(), invalidate: vi.fn(), error: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.save }));
vi.mock("@/lib/partners.functions", () => ({ savePartner: {} }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate: mocks.invalidate }), Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: mocks.error } }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.save.mockImplementation(async ({ data }: { data: PartnerSave }) => ({ ...data.content, id: data.id ?? "65c983c9-50cf-490f-9929-263dc51dba95", slug: data.slug, position: data.position }));
  mocks.invalidate.mockResolvedValue(undefined);
});
const existing: PartnerRecord = { ...emptyPartner(4).content, id: "65c983c9-50cf-490f-9929-263dc51dba95", slug: "protector", position: 4, name: { uk: "PROTECTOR®", en: "PROTECTOR®" }, logo: "https://example.org/logo.jpg", url: "https://protector.ua/", about: [{ uk: "Оригінал", en: "Original" }] };

describe("partner adding and editing", () => {
  it("saves a new partner and reads it back into the list", async () => {
    render(<AdminPartners initialPartners={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Додати партнера" }));
    fireEvent.change(screen.getByLabelText("Адреса сторінки"), { target: { value: "new-partner" } });
    fireEvent.change(screen.getByLabelText("Назва (UA)"), { target: { value: "Новий партнер" } });
    fireEvent.change(screen.getByLabelText("Сайт або соцмережа партнера"), { target: { value: "https://example.org/" } });
    fireEvent.change(screen.getByLabelText("Посилання на логотип"), { target: { value: "https://example.org/logo.jpg" } });
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledWith({ data: expect.objectContaining({ slug: "new-partner", content: expect.objectContaining({ name: { uk: "Новий партнер", en: "" } }) }) }));
    await screen.findByRole("heading", { name: "Новий партнер" });
  });
  it("saves edits without changing the English original or partner address", async () => {
    render(<AdminPartners initialPartners={[existing]} />);
    fireEvent.click(screen.getByRole("button", { name: "Редагувати" }));
    fireEvent.change(screen.getByLabelText("Опис — абзац 1 (UA)"), { target: { value: "Новий опис" } });
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalledWith({ data: expect.objectContaining({ id: existing.id, slug: "protector", content: expect.objectContaining({ about: [{ uk: "Новий опис", en: "Original" }] }) }) }));
  });
  it("keeps unsaved input after a failed save and a fresh list load", async () => {
    mocks.save.mockRejectedValue(new Error("Помилка збереження"));
    const view = render(<AdminPartners initialPartners={[existing]} />);
    fireEvent.click(screen.getByRole("button", { name: "Редагувати" }));
    fireEvent.change(screen.getByLabelText("Опис — абзац 1 (UA)"), { target: { value: "Незбережений опис" } });
    view.rerender(<AdminPartners initialPartners={[{ ...existing }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect((screen.getByLabelText("Опис — абзац 1 (UA)") as HTMLTextAreaElement).value).toBe("Незбережений опис");
  });
});