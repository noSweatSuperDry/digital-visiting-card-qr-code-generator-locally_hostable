import { describe, expect, it } from "vitest";
import { getCardUrl } from "@/lib/qr";

describe("getCardUrl", () => {
  it("builds a card URL from PUBLIC_APP_URL", () => {
    process.env.PUBLIC_APP_URL = "https://cards.example.com/";

    expect(getCardUrl("amina-green")).toBe(
      "https://cards.example.com/card/amina-green"
    );
  });
});
