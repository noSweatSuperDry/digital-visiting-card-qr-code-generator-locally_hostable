import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { withDatabaseUnavailableResponse } from "@/lib/db-errors";
import { requireAdminApiUser } from "@/lib/permissions";
import { rejectCrossOriginMutation } from "@/lib/security";
import { profileUserSelect } from "@/lib/user-selects";
import { getUnblockUserStatusError } from "@/lib/user-status";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const auth = await requireAdminApiUser();

  if (auth.response) {
    return auth.response;
  }

  const { id } = await context.params;

  return withDatabaseUnavailableResponse(async () => {
    const target = await prisma.user.findUnique({
      where: { id },
      select: { status: true }
    });

    if (!target) {
      return Response.json({ error: "User not found." }, { status: 404 });
    }

    const statusError = getUnblockUserStatusError(target.status);

    if (statusError) {
      return Response.json({ error: statusError }, { status: 409 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        status: "ACTIVE",
        removedAt: null
      },
      select: profileUserSelect
    });

    return Response.json({ user });
  });
}
