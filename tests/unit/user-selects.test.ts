import { describe, expect, it } from "vitest";
import {
  adminUserListSelect,
  profileUserSelect,
  profileUserWithCountSelect
} from "@/lib/user-selects";

const sensitiveUserFields = [
  "passwordHash",
  "qrCodeUrl",
  "removedAt",
  "updatedAt"
];

describe("safe user selects", () => {
  it("keeps profile responses free of password hashes", () => {
    expect(profileUserSelect).not.toHaveProperty("passwordHash");
    expect(profileUserWithCountSelect).not.toHaveProperty("passwordHash");
  });

  it("keeps admin list responses narrow", () => {
    for (const field of sensitiveUserFields) {
      expect(adminUserListSelect).not.toHaveProperty(field);
    }
  });
});
