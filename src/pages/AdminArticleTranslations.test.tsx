// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdminBlog from "./AdminBlog";
import AdminTips from "./AdminTips";

const mocks = vi.hoisted(() => ({ translate: vi.fn(), insert: vi.fn(), error: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "admin" }, isAdmin: true, loading: false }) }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.translate }));
vi.mock("@/lib/translate-article.functions", () => ({ translateArticleToEnglish: {} }));
vi.mock("@/lib/router-compat", () => ({ Navigate: () => null, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("sonner", () => ({ toast: { error: mocks.error, success: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({
  select: () => ({ order: async () => ({ data: [], error: null }) }), insert: mocks.insert,
}) } }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.translate.mockResolvedValue({ title_en: "Fartlek run", excerpt_en: "", content_en: "22 km together", location_en: "Kharkiv", youtube_title_en: "", youtube_title_2_en: "" });
  mocks.insert.mockResolvedValue({ error: null });
});

describe.each([ ["blog", AdminBlog, "Додати подію"], ["tips", AdminTips, "Додати статтю"] ] as const)("%s automatic translation", (_kind, Editor, addLabel) => {
  function enterArticle() {
    render(<Editor />);
    fireEvent.click(screen.getByRole("button", { name: addLabel }));
    const inputs = screen.getAllByRole("textbox");
    const title = inputs[0];
    if (!title) throw new Error("Missing title field");
    fireEvent.change(title, { target: { value: "Пробіжка Фартлек" } });
    const textareas = document.querySelectorAll("textarea");
    const content = textareas[textareas.length - 1];
    if (!content) throw new Error("Missing content field");
    fireEvent.change(content, { target: { value: "22 км разом" } });
  }
  it("saves a new article with its English translation and unchanged Ukrainian source", async () => {
    enterArticle();
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({ title: "Пробіжка Фартлек", content: "22 км разом", title_en: "Fartlek run", content_en: "22 km together" })));
    expect(mocks.translate).toHaveBeenCalledTimes(1);
  });
  it("does not save an untranslated article when translation fails", async () => {
    mocks.translate.mockRejectedValue(new Error("Translation unavailable"));
    enterArticle();
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalled());
    expect(mocks.insert).not.toHaveBeenCalled();
    expect((screen.getAllByRole("textbox")[0] as HTMLInputElement).value).toBe("Пробіжка Фартлек");
  });
});