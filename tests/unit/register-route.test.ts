import { Role, UserStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const userMock = vi.hoisted(() => ({
  create: vi.fn()
}));

const hashMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db", () => ({
  prisma: {
    user: userMock
  }
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: hashMock
  }
}));

import { POST } from "@/app/api/register/route";

const validRegistration = {
  email: "amina@example.com",
  password: "Secure123!",
  name: "Amina Green",
  position: "Sustainability Lead",
  phone: "+358 40 123 4567",
  companyName: "your_company_name",
  website: "https://your_company_name.example",
  cardSlug: "amina-green",
  socials: []
};

describe("register route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hashMock.mockResolvedValue("hashed-password");
    userMock.create.mockResolvedValue({
      id: "user-1",
      email: validRegistration.email,
      name: validRegistration.name,
      role: Role.USER,
      status: UserStatus.ACTIVE,
      cardSlug: validRegistration.cardSlug
    });
  });

  it("creates self-registered users as active non-admin users", async () => {
    const request = new Request("https://cards.example.com/api/register", {
      headers: {
        "content-type": "application/json",
        origin: "https://cards.example.com"
      },
      method: "POST",
      body: JSON.stringify({
        ...validRegistration,
        role: "ADMIN",
        status: "BLOCKED"
      })
    });

    const response = await POST(request as never);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.user.role).toBe(Role.USER);
    expect(json.user.status).toBe(UserStatus.ACTIVE);
    expect(userMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: Role.USER,
          status: UserStatus.ACTIVE,
          passwordHash: "hashed-password"
        })
      })
    );
  });

  it("rejects invalid registration data", async () => {
    const request = new Request("https://cards.example.com/api/register", {
      headers: {
        "content-type": "application/json",
        origin: "https://cards.example.com"
      },
      method: "POST",
      body: JSON.stringify({
        ...validRegistration,
        email: "not-an-email"
      })
    });

    const response = await POST(request as never);

    expect(response.status).toBe(400);
    expect(userMock.create).not.toHaveBeenCalled();
  });

  it("returns a safe 503 response when the database is unavailable", async () => {
    const databaseError = new Error("Environment variable not found: DATABASE_URL");
    databaseError.name = "PrismaClientInitializationError";
    userMock.create.mockRejectedValueOnce(databaseError);
    const request = new Request("https://cards.example.com/api/register", {
      headers: {
        "content-type": "application/json",
        origin: "https://cards.example.com"
      },
      method: "POST",
      body: JSON.stringify(validRegistration)
    });

    const response = await POST(request as never);

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error:
        "Database is unavailable. Configure DATABASE_URL and run migrations before using this feature."
    });
  });
});
