import { describe, expect, it } from "vitest";
import { getLastCardViewLabel } from "@/components/admin/user-table-utils";

describe("getLastCardViewLabel", () => {
  it("returns a placeholder when a card has not been viewed", () => {
    expect(getLastCardViewLabel({ cardViews: [] })).toBe("-");
  });

  it("formats the latest card view timestamp", () => {
    const viewedAt = new Date("2026-06-22T09:30:00.000Z");

    expect(getLastCardViewLabel({ cardViews: [{ viewedAt }] })).toBe(
      viewedAt.toLocaleString()
    );
  });
});
