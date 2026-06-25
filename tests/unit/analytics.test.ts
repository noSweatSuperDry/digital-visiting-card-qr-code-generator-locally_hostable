import { beforeEach, describe, expect, it, vi } from "vitest";

const cardViewMock = vi.hoisted(() => ({
  create: vi.fn(),
  findFirst: vi.fn()
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    cardView: cardViewMock
  }
}));

import {
  getCardViewDedupWindowMs,
  getCardViewMetadata,
  hashIp,
  isWithinDedupWindow,
  recordCardView
} from "@/lib/analytics";

describe("analytics helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.CARD_VIEW_DEDUP_WINDOW_SECONDS;
    process.env.NEXTAUTH_SECRET = "test-secret";
  });

  it("hashes IP addresses with the auth secret", () => {
    expect(hashIp("203.0.113.10")).toBe(hashIp("203.0.113.10"));
    expect(hashIp("203.0.113.10")).not.toBe("203.0.113.10");
  });

  it("extracts metadata without storing a raw IP address", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.10, 198.51.100.2",
      "user-agent": "UnitTest Browser",
      referer: "https://example.com/ref"
    });

    expect(getCardViewMetadata(headers)).toEqual({
      referrer: "https://example.com/ref",
      userAgent: "UnitTest Browser",
      ipHash: hashIp("203.0.113.10")
    });
  });

  it("uses a configurable deduplication window", () => {
    process.env.CARD_VIEW_DEDUP_WINDOW_SECONDS = "60";

    expect(getCardViewDedupWindowMs()).toBe(60_000);
    expect(
      isWithinDedupWindow(
        new Date("2026-06-22T09:00:30.000Z"),
        new Date("2026-06-22T09:01:00.000Z"),
        getCardViewDedupWindowMs()
      )
    ).toBe(true);
    expect(
      isWithinDedupWindow(
        new Date("2026-06-22T08:59:00.000Z"),
        new Date("2026-06-22T09:01:00.000Z"),
        getCardViewDedupWindowMs()
      )
    ).toBe(false);
  });

  it("skips creating duplicate card views inside the dedupe window", async () => {
    cardViewMock.findFirst.mockResolvedValueOnce({ id: "existing-view" });
    const headers = new Headers({
      "x-real-ip": "203.0.113.10",
      "user-agent": "UnitTest Browser"
    });

    await expect(recordCardView("user-1", headers)).resolves.toEqual({
      recorded: false,
      reason: "duplicate"
    });
    expect(cardViewMock.create).not.toHaveBeenCalled();
  });

  it("records new card views when no duplicate exists", async () => {
    cardViewMock.findFirst.mockResolvedValueOnce(null);
    cardViewMock.create.mockResolvedValueOnce({ id: "new-view" });
    const headers = new Headers({
      "x-real-ip": "203.0.113.10",
      "user-agent": "UnitTest Browser",
      referer: "https://example.com"
    });

    await expect(recordCardView("user-1", headers)).resolves.toEqual({
      recorded: true,
      reason: null
    });
    expect(cardViewMock.create).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        referrer: "https://example.com",
        userAgent: "UnitTest Browser",
        ipHash: hashIp("203.0.113.10")
      }
    });
  });
});
