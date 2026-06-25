import { UserStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { recordCardView } from "@/lib/analytics";
import { prisma } from "@/lib/db";
import { withDatabaseUnavailableResponse } from "@/lib/db-errors";
import { rejectCrossOriginMutation } from "@/lib/security";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const { slug } = await context.params;

  return withDatabaseUnavailableResponse(async () => {
    const user = await prisma.user.findUnique({
      where: { cardSlug: slug }
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return Response.json({ ok: false }, { status: 404 });
    }

    const result = await recordCardView(user.id, request.headers);

    return Response.json({ ok: true, recorded: result.recorded });
  });
}
