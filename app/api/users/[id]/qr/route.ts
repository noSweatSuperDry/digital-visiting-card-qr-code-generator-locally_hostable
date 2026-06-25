import { Role } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { withDatabaseUnavailableResponse } from "@/lib/db-errors";
import { canEditUser, forbiddenResponse, requireActiveApiUser } from "@/lib/permissions";
import { createQrPngDataUrl, createQrSvg, getCardUrl } from "@/lib/qr";
import { rejectCrossOriginMutation } from "@/lib/security";
import { getQrGenerationStatusError } from "@/lib/user-status";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const auth = await requireActiveApiUser();

  if (auth.response) {
    return auth.response;
  }

  const actor = auth.user;
  const { id } = await context.params;

  if (!canEditUser(actor, id) && actor.role !== Role.ADMIN) {
    return forbiddenResponse();
  }

  return withDatabaseUnavailableResponse(async () => {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        cardSlug: true,
        status: true
      }
    });

    if (!user) {
      return Response.json({ error: "User not found." }, { status: 404 });
    }

    const statusError = getQrGenerationStatusError(user.status);

    if (statusError) {
      return Response.json({ error: statusError }, { status: 409 });
    }

    const [pngDataUrl, svg] = await Promise.all([
      createQrPngDataUrl(user.cardSlug),
      createQrSvg(user.cardSlug)
    ]);

    await prisma.user.update({
      where: { id },
      data: { qrCodeUrl: pngDataUrl }
    });

    return Response.json({
      pngDataUrl,
      svg,
      publicUrl: getCardUrl(user.cardSlug)
    });
  });
}
