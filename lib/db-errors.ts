export function isDatabaseUnavailableError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.name === "PrismaClientInitializationError" ||
    error.message.includes("Environment variable not found") ||
    error.message.includes("Can't reach database server") ||
    error.message.includes("Authentication failed against database server")
  );
}

export function databaseUnavailableResponse() {
  return Response.json(
    {
      error:
        "Database is unavailable. Configure DATABASE_URL and run migrations before using this feature."
    },
    { status: 503 }
  );
}

export async function withDatabaseUnavailableResponse<T extends Response>(
  action: () => Promise<T>
) {
  try {
    return await action();
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return databaseUnavailableResponse();
    }

    throw error;
  }
}
