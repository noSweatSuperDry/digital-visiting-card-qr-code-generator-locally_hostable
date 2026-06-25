import { Role, UserStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.hoisted(() => ({
  getAuthSession: vi.fn()
}));

const userMock = vi.hoisted(() => ({
  findUnique: vi.fn()
}));

vi.mock("@/lib/auth", () => ({
  getAuthSession: authMock.getAuthSession
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    user: userMock
  }
}));

import { requireActiveApiUser, requireAdminApiUser } from "@/lib/permissions";

const activeUser = {
  id: "user-1",
  email: "user@example.com",
  name: "Amina Green",
  role: Role.USER,
  status: UserStatus.ACTIVE,
  socials: []
};

describe("API permission helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when no session exists", async () => {
    authMock.getAuthSession.mockResolvedValueOnce(null);

    const result = await requireActiveApiUser();

    expect(result.user).toBeNull();
    expect(result.response?.status).toBe(401);
    await expect(result.response?.json()).resolves.toEqual({
      error: "Authentication required."
    });
  });

  it("returns 403 for blocked users", async () => {
    authMock.getAuthSession.mockResolvedValueOnce({
      user: { id: "user-1" }
    });
    userMock.findUnique.mockResolvedValueOnce({
      ...activeUser,
      status: UserStatus.BLOCKED
    });

    const result = await requireActiveApiUser();

    expect(result.user).toBeNull();
    expect(result.response?.status).toBe(403);
    await expect(result.response?.json()).resolves.toEqual({
      error: "This account is currently blocked."
    });
  });

  it("returns 503 when the database is unavailable", async () => {
    const databaseError = new Error("Environment variable not found: DATABASE_URL");
    databaseError.name = "PrismaClientInitializationError";
    authMock.getAuthSession.mockResolvedValueOnce({
      user: { id: "user-1" }
    });
    userMock.findUnique.mockRejectedValueOnce(databaseError);

    const result = await requireActiveApiUser();

    expect(result.user).toBeNull();
    expect(result.response?.status).toBe(503);
  });

  it("returns an active user for valid API sessions", async () => {
    authMock.getAuthSession.mockResolvedValueOnce({
      user: { id: "user-1" }
    });
    userMock.findUnique.mockResolvedValueOnce(activeUser);

    const result = await requireActiveApiUser();

    expect(result.response).toBeNull();
    expect(result.user?.id).toBe("user-1");
  });

  it("returns 403 when an active user is not an admin", async () => {
    authMock.getAuthSession.mockResolvedValueOnce({
      user: { id: "user-1" }
    });
    userMock.findUnique.mockResolvedValueOnce(activeUser);

    const result = await requireAdminApiUser();

    expect(result.user).toBeNull();
    expect(result.response?.status).toBe(403);
  });

  it("allows active admins", async () => {
    authMock.getAuthSession.mockResolvedValueOnce({
      user: { id: "admin-1" }
    });
    userMock.findUnique.mockResolvedValueOnce({
      ...activeUser,
      id: "admin-1",
      role: Role.ADMIN
    });

    const result = await requireAdminApiUser();

    expect(result.response).toBeNull();
    expect(result.user?.role).toBe(Role.ADMIN);
  });
});
