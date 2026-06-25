import { UserStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  getBlockUserStatusError,
  getQrGenerationStatusError,
  getProfileStatusChangeError,
  getProfileStatusUpdateData,
  getUnblockUserStatusError
} from "@/lib/user-status";

describe("user status transition rules", () => {
  it("allows active users to be blocked", () => {
    expect(getBlockUserStatusError(UserStatus.ACTIVE)).toBeNull();
  });

  it("does not block removed users", () => {
    expect(getBlockUserStatusError(UserStatus.REMOVED)).toBe(
      "Removed users cannot be blocked."
    );
  });

  it("allows blocked users to be unblocked", () => {
    expect(getUnblockUserStatusError(UserStatus.BLOCKED)).toBeNull();
  });

  it("does not unblock removed users", () => {
    expect(getUnblockUserStatusError(UserStatus.REMOVED)).toBe(
      "Removed users cannot be unblocked."
    );
  });

  it("does not regenerate QR codes for removed users", () => {
    expect(getQrGenerationStatusError(UserStatus.REMOVED)).toBe(
      "Removed users cannot regenerate QR codes."
    );
    expect(getQrGenerationStatusError(UserStatus.ACTIVE)).toBeNull();
  });

  it("does not reactivate removed users from profile editing", () => {
    expect(
      getProfileStatusChangeError(UserStatus.REMOVED, UserStatus.ACTIVE)
    ).toBe("Removed users cannot be reactivated from profile editing.");
  });

  it("allows non-removed profile status changes", () => {
    expect(
      getProfileStatusChangeError(UserStatus.BLOCKED, UserStatus.ACTIVE)
    ).toBeNull();
  });

  it("sets removedAt when profile editing marks a user removed", () => {
    const now = new Date("2026-06-22T09:30:00.000Z");

    expect(
      getProfileStatusUpdateData(UserStatus.ACTIVE, UserStatus.REMOVED, now)
    ).toEqual({
      status: UserStatus.REMOVED,
      removedAt: now
    });
  });

  it("clears removedAt for allowed non-removed status changes", () => {
    expect(
      getProfileStatusUpdateData(UserStatus.BLOCKED, UserStatus.ACTIVE)
    ).toEqual({
      status: UserStatus.ACTIVE,
      removedAt: null
    });
  });

  it("does not emit status data when status is unchanged", () => {
    expect(
      getProfileStatusUpdateData(UserStatus.ACTIVE, UserStatus.ACTIVE)
    ).toEqual({});
  });
});
