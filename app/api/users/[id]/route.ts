import { Prisma, Role } from "@prisma/client";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import {
  databaseUnavailableResponse,
  isDatabaseUnavailableError,
  withDatabaseUnavailableResponse
} from "@/lib/db-errors";
import {
  canEditUser,
  forbiddenResponse,
  requireActiveApiUser
} from "@/lib/permissions";
import { rejectCrossOriginMutation } from "@/lib/security";
import { profileUserSelect, profileUserWithCountSelect } from "@/lib/user-selects";
import {
  adminPatchSchema,
  formatZodErrors,
  profileUpdateSchema
} from "@/lib/validation";
import {
  getProfileStatusChangeError,
  getProfileStatusUpdateData
} from "@/lib/user-status";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const auth = await requireActiveApiUser();

  if (auth.response) {
    return auth.response;
  }

  const actor = auth.user;
  const { id } = await context.params;

  if (!canEditUser(actor, id)) {
    return forbiddenResponse();
  }

  return withDatabaseUnavailableResponse(async () => {
    const user = await prisma.user.findUnique({
      where: { id },
      select: profileUserWithCountSelect
    });

    if (!user) {
      return Response.json({ error: "User not found." }, { status: 404 });
    }

    return Response.json({ user });
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  if (!canEditUser(actor, id)) {
    return forbiddenResponse();
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      cardSlug: true
    }
  });

  if (!target) {
    return Response.json({ error: "User not found." }, { status: 404 });
  }

  const json = await request.json();
  const parsed = profileUpdateSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }

  const adminParsed =
    actor.role === Role.ADMIN ? adminPatchSchema.safeParse(json) : null;

  if (adminParsed && !adminParsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: formatZodErrors(adminParsed.error) },
      { status: 400 }
    );
  }

  const statusError = adminParsed?.success
    ? getProfileStatusChangeError(target.status, adminParsed.data.status)
    : null;

  if (statusError) {
    return Response.json({ error: statusError }, { status: 409 });
  }

  const { socials, ...profile } = parsed.data;
  const statusUpdateData =
    adminParsed?.success && adminParsed.data.status
      ? getProfileStatusUpdateData(target.status, adminParsed.data.status)
      : {};
  const adminRoleData =
    adminParsed?.success && adminParsed.data.role ? { role: adminParsed.data.role } : {};

  try {
    const updated = await prisma.$transaction(async (tx) => {
      if (target.cardSlug !== profile.cardSlug) {
        await tx.slugRedirect.upsert({
          where: { oldSlug: target.cardSlug },
          update: {
            newSlug: profile.cardSlug,
            userId: target.id
          },
          create: {
            oldSlug: target.cardSlug,
            newSlug: profile.cardSlug,
            userId: target.id
          }
        });
      }

      await tx.socialLink.deleteMany({ where: { userId: id } });

      return tx.user.update({
        where: { id },
        data: {
          email: profile.email,
          name: profile.name,
          position: profile.position ?? null,
          phone: profile.phone ?? null,
          companyName: profile.companyName ?? null,
          website: profile.website ?? null,
          imageUrl: profile.imageUrl ?? null,
          companyLogoUrl: profile.companyLogoUrl ?? null,
          cardSlug: profile.cardSlug,
          ...adminRoleData,
          ...statusUpdateData,
          socials: {
            create: socials.map(({ id: _id, ...social }) => social)
          }
        },
        select: profileUserSelect
      });
    });

    return Response.json({ user: updated });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "Email or slug already exists." },
        { status: 409 }
      );
    }

    if (isDatabaseUnavailableError(error)) {
      return databaseUnavailableResponse();
    }

    throw error;
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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

  if (actor.role !== Role.ADMIN) {
    return forbiddenResponse();
  }

  return withDatabaseUnavailableResponse(async () => {
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!target) {
      return Response.json({ error: "User not found." }, { status: 404 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        status: "REMOVED",
        removedAt: new Date()
      },
      select: profileUserSelect
    });

    return Response.json({ user });
  });
}
