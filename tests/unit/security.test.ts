import { describe, expect, it } from "vitest";
import { isSameOriginRequest, rejectCrossOriginMutation } from "@/lib/security";

describe("same-origin mutation guard", () => {
  it("allows requests without an Origin header", () => {
    const request = new Request("https://cards.example.com/api/users", {
      method: "POST"
    });

    expect(isSameOriginRequest(request)).toBe(true);
    expect(rejectCrossOriginMutation(request)).toBeNull();
  });

  it("allows same-origin requests", () => {
    const request = new Request("https://cards.example.com/api/users", {
      headers: { origin: "https://cards.example.com" },
      method: "POST"
    });

    expect(isSameOriginRequest(request)).toBe(true);
    expect(rejectCrossOriginMutation(request)).toBeNull();
  });

  it("rejects cross-origin mutation requests", async () => {
    const request = new Request("https://cards.example.com/api/users", {
      headers: { origin: "https://evil.example" },
      method: "POST"
    });

    const response = rejectCrossOriginMutation(request);

    expect(isSameOriginRequest(request)).toBe(false);
    expect(response?.status).toBe(403);
    await expect(response?.json()).resolves.toEqual({
      error: "Cross-origin mutation rejected."
    });
  });
});
