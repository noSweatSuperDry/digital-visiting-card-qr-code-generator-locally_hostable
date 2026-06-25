import { UserStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { getPublicCardState, toPublicCardUser } from "@/lib/public-card";

describe("getPublicCardState", () => {
  it("returns active state for active users", () => {
    expect(getPublicCardState({ status: UserStatus.ACTIVE })).toEqual({
      type: "active"
    });
  });

  it("returns unavailable state for blocked users", () => {
    expect(getPublicCardState({ status: UserStatus.BLOCKED })).toEqual({
      type: "blocked",
      status: 403,
      message: "This card is currently unavailable."
    });
  });

  it("returns not found state for removed users", () => {
    expect(getPublicCardState({ status: UserStatus.REMOVED })).toEqual({
      type: "not-found",
      status: 404,
      message: "Card not found."
    });
  });

  it("returns not found state when no user exists", () => {
    expect(getPublicCardState(null)).toEqual({
      type: "not-found",
      status: 404,
      message: "Card not found."
    });
  });
});

describe("toPublicCardUser", () => {
  it("returns only fields safe for public card consumers", () => {
    const publicUser = toPublicCardUser({
      email: "user@example.com",
      name: "Amina Green",
      position: "Sustainability Lead",
      phone: "+358 40 123 4567",
      companyName: "your_company_name",
      website: "https://your_company_name.example",
      imageUrl: null,
      companyLogoUrl: null,
      cardSlug: "amina-green",
      status: UserStatus.ACTIVE,
      socials: [
        {
          id: "social-1",
          platform: "linkedin",
          label: "LinkedIn",
          url: "https://linkedin.example",
          icon: null
        }
      ]
    });

    expect(publicUser).toEqual({
      email: "user@example.com",
      name: "Amina Green",
      position: "Sustainability Lead",
      phone: "+358 40 123 4567",
      companyName: "your_company_name",
      website: "https://your_company_name.example",
      imageUrl: null,
      companyLogoUrl: null,
      cardSlug: "amina-green",
      socials: [
        {
          id: "social-1",
          platform: "linkedin",
          label: "LinkedIn",
          url: "https://linkedin.example",
          icon: null
        }
      ]
    });
    expect(publicUser).not.toHaveProperty("passwordHash");
    expect(publicUser).not.toHaveProperty("role");
    expect(publicUser).not.toHaveProperty("status");
    expect(publicUser).not.toHaveProperty("qrCodeUrl");
  });
});
