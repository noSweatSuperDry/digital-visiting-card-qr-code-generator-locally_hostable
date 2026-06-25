import { Prisma, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { databaseUnavailableResponse, isDatabaseUnavailableError } from "@/lib/db-errors";
import { rejectCrossOriginMutation } from "@/lib/security";
import { formatZodErrors, registrationSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);

  if (originError) {
    return originError;
  }

  const json = await request.json();
  const parsed = registrationSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed.", issues: formatZodErrors(parsed.error) },
      { status: 400 }
    );
  }

  const { socials, password, ...profile } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: {
        email: profile.email,
        passwordHash,
        role: Role.USER,
        status: UserStatus.ACTIVE,
        name: profile.name,
        position: profile.position,
        phone: profile.phone ?? null,
        companyName: profile.companyName ?? null,
        website: profile.website ?? null,
        imageUrl: profile.imageUrl ?? null,
        companyLogoUrl: profile.companyLogoUrl ?? null,
        cardSlug: profile.cardSlug,
        socials: {
          create: socials.map(({ id: _id, ...social }) => social)
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        cardSlug: true
      }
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
