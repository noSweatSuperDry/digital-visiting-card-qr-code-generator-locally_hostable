import { Role, UserStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.hoisted(() => ({
  getAuthSession: vi.fn()
}));

const prismaMock = vi.hoisted(() => {
  const tx = {
    slugRedirect: {
      upsert: vi.fn()
    },
    socialLink: {
      deleteMany: vi.fn()
    },
    user: {
      update: vi.fn()
    }
  };

  return {
    tx,
    prisma: {
      user: {
        findUnique: vi.fn()
      },
      $transaction: vi.fn((callback) => callback(tx))
    }
  };
});

vi.mock("@/lib/auth", () => ({
  getAuthSession: authMock.getAuthSession
}));

vi.mock("@/lib/db", () => ({
  prisma: prismaMock.prisma
}));

import { PATCH } from "@/app/api/users/[id]/route";

const activeUser = {
  id: "user-1",
  email: "user@example.com",
  role: Role.USER,
  status: UserStatus.ACTIVE,
  name: "Amina Green",
  position: "Sustainability Lead",
  phone: "+358 40 123 4567",
  companyName: "your_company_name",
  website: "https://your_company_name.example",
  imageUrl: null,
  companyLogoUrl: null,
  cardSlug: "amina-green",
  qrCodeUrl: null,
  createdAt: new Date("2026-06-22T09:00:00.000Z"),
  updatedAt: new Date("2026-06-22T09:00:00.000Z"),
  removedAt: null,
  socials: []
};

describe("PATCH /api/users/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMock.getAuthSession.mockResolvedValue({
      user: {
        id: "user-1"
      }
    });
  });

  it("allows an active user to update their own card profile", async () => {
    const updatedUser = {
      ...activeUser,
      companyName: "your_company_name Runtime"
    };
    prismaMock.prisma.user.findUnique
      .mockResolvedValueOnce(activeUser)
      .mockResolvedValueOnce({
        id: activeUser.id,
        status: activeUser.status,
        cardSlug: activeUser.cardSlug
      });
    prismaMock.tx.user.update.mockResolvedValueOnce(updatedUser);

    const response = await PATCH(
      new Request("http://localhost/api/users/user-1", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: activeUser.email,
          name: activeUser.name,
          position: activeUser.position,
          phone: activeUser.phone,
          companyName: "your_company_name Runtime",
          website: activeUser.website,
          imageUrl: activeUser.imageUrl,
          companyLogoUrl: activeUser.companyLogoUrl,
          cardSlug: activeUser.cardSlug,
          socials: []
        })
      }) as never,
      {
        params: Promise.resolve({
          id: "user-1"
        })
      }
    );

    await expect(response.json()).resolves.toEqual({
      user: {
        ...updatedUser,
        createdAt: updatedUser.createdAt.toISOString(),
        updatedAt: updatedUser.updatedAt.toISOString()
      }
    });
    expect(response.status).toBe(200);
    expect(prismaMock.tx.socialLink.deleteMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1"
      }
    });
    expect(prismaMock.tx.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: "user-1"
        },
        data: expect.objectContaining({
          companyName: "your_company_name Runtime",
          cardSlug: activeUser.cardSlug
        })
      })
    );
  });

  it("creates a redirect when a profile slug changes", async () => {
    const updatedUser = {
      ...activeUser,
      cardSlug: "amina-green-new"
    };
    prismaMock.prisma.user.findUnique
      .mockResolvedValueOnce(activeUser)
      .mockResolvedValueOnce({
        id: activeUser.id,
        status: activeUser.status,
        cardSlug: activeUser.cardSlug
      });
    prismaMock.tx.user.update.mockResolvedValueOnce(updatedUser);

    const response = await PATCH(
      new Request("http://localhost/api/users/user-1", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: activeUser.email,
          name: activeUser.name,
          position: activeUser.position,
          phone: activeUser.phone,
          companyName: activeUser.companyName,
          website: activeUser.website,
          imageUrl: activeUser.imageUrl,
          companyLogoUrl: activeUser.companyLogoUrl,
          cardSlug: "amina-green-new",
          socials: []
        })
      }) as never,
      {
        params: Promise.resolve({
          id: "user-1"
        })
      }
    );

    expect(response.status).toBe(200);
    expect(prismaMock.tx.slugRedirect.upsert).toHaveBeenCalledWith({
      where: {
        oldSlug: "amina-green"
      },
      update: {
        newSlug: "amina-green-new",
        userId: "user-1"
      },
      create: {
        oldSlug: "amina-green",
        newSlug: "amina-green-new",
        userId: "user-1"
      }
    });
  });
});
