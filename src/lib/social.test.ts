import { describe, expect, it } from "vitest";
import {
  INSTAGRAM_URL,
  TELEGRAM_CHANNEL_URL,
  TELEGRAM_CHAT_URL,
  TELEGRAM_MUSIC_URL,
} from "@/lib/social";
import { organizationJsonLd } from "@/lib/jsonld";

describe("Fartlek social links", () => {
  it("points the channel at the public @fartlekua address", () => {
    expect(TELEGRAM_CHANNEL_URL).toBe("https://t.me/fartlekua");
  });

  it("points the running-music channel at the Fartlek band", () => {
    expect(TELEGRAM_MUSIC_URL).toBe("https://t.me/aigurtfartlek");
  });

  it("keeps the chat and Instagram addresses unchanged", () => {
    expect(TELEGRAM_CHAT_URL).toBe("https://t.me/+KgEHRsz677s4Zjhi");
    expect(INSTAGRAM_URL).toBe("https://www.instagram.com/fartlekua/");
  });

  it("lists both public Telegram channels in the organization structured data", () => {
    const organization = organizationJsonLd().find((entry) => entry["@type"] === "Organization");
    const sameAs = (organization as { sameAs?: string[] } | undefined)?.sameAs ?? [];

    expect(sameAs).toContain(TELEGRAM_CHANNEL_URL);
    expect(sameAs).toContain(TELEGRAM_MUSIC_URL);
  });
});
