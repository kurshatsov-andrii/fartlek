import { describe, expect, it } from "vitest";
import { isSeoEditorHidden, seoPathKey } from "./seo-editor-paths";

describe("admin SEO button", () => {
  it("is offered on the organizers catalog and organizer profiles", () => {
    expect(isSeoEditorHidden("/organizers")).toBe(false);
    expect(isSeoEditorHidden("/organizers/total-run")).toBe(false);
    expect(isSeoEditorHidden("/clubs/fartlek")).toBe(false);
    expect(isSeoEditorHidden("/")).toBe(false);
  });
  it("stays hidden in the organizer cabinet, admin area and sign-in screens", () => {
    expect(isSeoEditorHidden("/organizer")).toBe(true);
    expect(isSeoEditorHidden("/organizer/events/new")).toBe(true);
    expect(isSeoEditorHidden("/admin/seo")).toBe(true);
    expect(isSeoEditorHidden("/auth")).toBe(true);
  });
  it("is not offered on personal and service pages, where a saved title would never show", () => {
    for (const p of ["/profile", "/my-events", "/saved", "/compare", "/ticket/abc", "/payment/success", "/payment-success", "/unsubscribe", "/clubs/edit", "/organizers/edit"]) {
      expect(isSeoEditorHidden(p)).toBe(true);
    }
    expect(isSeoEditorHidden("/events/some-race/participants")).toBe(false);
    expect(isSeoEditorHidden("/clubs/editors-club")).toBe(false);
  });
  it("stores a page under one key with or without a trailing slash", () => {
    expect(seoPathKey("/organizers/")).toBe("/organizers");
    expect(seoPathKey("/")).toBe("/");
  });
});
