import { describe, expect, it } from "vitest";
import {
  databaseUnavailableResponse,
  isDatabaseUnavailableError,
  withDatabaseUnavailableResponse
} from "@/lib/db-errors";

describe("database error helpers", () => {
  it("detects Prisma initialization errors", () => {
    const error = new Error("Environment variable not found: DATABASE_URL");
    error.name = "PrismaClientInitializationError";

    expect(isDatabaseUnavailableError(error)).toBe(true);
  });

  it("does not classify unrelated errors as database unavailability", () => {
    expect(isDatabaseUnavailableError(new Error("Something else"))).toBe(false);
  });

  it("returns a safe service-unavailable response", async () => {
    const response = databaseUnavailableResponse();

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      error:
        "Database is unavailable. Configure DATABASE_URL and run migrations before using this feature."
    });
  });

  it("wraps database-unavailable errors with a safe response", async () => {
    const error = new Error("Can't reach database server");

    const response = await withDatabaseUnavailableResponse(async () => {
      throw error;
    });

    expect(response.status).toBe(503);
  });

  it("does not swallow unrelated errors", async () => {
    await expect(
      withDatabaseUnavailableResponse(async () => {
        throw new Error("Unexpected");
      })
    ).rejects.toThrow("Unexpected");
  });
});
