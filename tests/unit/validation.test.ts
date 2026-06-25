import { describe, expect, it } from "vitest";
import { registrationSchema, profileUpdateSchema } from "@/lib/validation";

const validProfile = {
  email: "amina@example.com",
  name: "Amina Green",
  position: "Sustainability Lead",
  phone: "+358 40 123 4567",
  companyName: "your_company_name",
  website: "https://your_company_name.example",
  cardSlug: "amina-green",
  socials: [
    {
      platform: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/company/your_company_name"
    }
  ]
};

describe("profileUpdateSchema", () => {
  it("accepts a valid card profile", () => {
    expect(profileUpdateSchema.safeParse(validProfile).success).toBe(true);
  });

  it("accepts nullable optional fields from existing database profiles", () => {
    const parsed = profileUpdateSchema.safeParse({
      ...validProfile,
      phone: null,
      companyName: null,
      website: null,
      imageUrl: null,
      companyLogoUrl: null
    });

    expect(parsed.success).toBe(true);
    expect(parsed.success ? parsed.data.imageUrl : "invalid").toBeUndefined();
    expect(parsed.success ? parsed.data.companyLogoUrl : "invalid").toBeUndefined();
  });

  it("rejects invalid slugs", () => {
    expect(
      profileUpdateSchema.safeParse({
        ...validProfile,
        cardSlug: "Amina Green"
      }).success
    ).toBe(false);
  });

  it("rejects invalid social URLs", () => {
    expect(
      profileUpdateSchema.safeParse({
        ...validProfile,
        socials: [{ platform: "github", url: "not-a-url" }]
      }).success
    ).toBe(false);
  });

  it("rejects invalid phone values", () => {
    expect(
      profileUpdateSchema.safeParse({
        ...validProfile,
        phone: "abc"
      }).success
    ).toBe(false);
  });

  it("requires a position", () => {
    expect(
      profileUpdateSchema.safeParse({
        ...validProfile,
        position: ""
      }).success
    ).toBe(false);
  });
});

describe("registrationSchema", () => {
  it("accepts valid self-service registration data", () => {
    expect(
      registrationSchema.safeParse({
        ...validProfile,
        password: "Secure123!"
      }).success
    ).toBe(true);
  });

  it("does not accept role escalation input", () => {
    const parsed = registrationSchema.safeParse({
      ...validProfile,
      password: "Secure123!",
      role: "ADMIN"
    });

    expect(parsed.success).toBe(true);
    expect(parsed.success ? "role" in parsed.data : true).toBe(false);
  });
});
