import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import {
  databaseUnavailableResponse,
  isDatabaseUnavailableError,
  withDatabaseUnavailableResponse
} from "@/lib/db-errors";
import { requireAdminApiUser } from "@/lib/permissions";
import { rejectCrossOriginMutation } from "@/lib/security";
import { adminUserListSelect, profileUserSelect } from "@/lib/user-selects";
import { createUserSchema, formatZodErrors } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiUser();

  if (auth.response) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim();
  const status = searchParams.get("status") || undefined;
  const role = searchParams.get("role") || undefined;

  return withDatabaseUnavailableResponse(async () => {
    const users = await prisma.user.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(role ? { role: role as never } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { position: { contains: search, mode: "insensitive" } },
                { cardSlug: { contains: search, mode: "insensitive" } }
              ]
            }
          : {})
      },
      select: adminUserListSelect,
      orderBy: { createdAt: "desc" }
    });

    return Response.json({ users });
  });
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const auth = await requireAdminApiUser();

  if (auth.response) {
    return auth.response;
  }

  const json = await request.json();
  const parsed = createUserSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }

  const { socials, password, role, status, ...profile } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: {
        ...profile,
        passwordHash,
        role: role ?? Role.USER,
        status,
        position: profile.position ?? null,
        phone: profile.phone ?? null,
        companyName: profile.companyName ?? null,
        website: profile.website ?? null,
        imageUrl: profile.imageUrl ?? null,
        companyLogoUrl: profile.companyLogoUrl ?? null,
        socials: {
          create: socials.map(({ id: _id, ...social }) => social)
        }
      },
      select: profileUserSelect
    });

    return Response.json({ user }, { status: 201 });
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
