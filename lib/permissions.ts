import { Role, UserStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { databaseUnavailableResponse, isDatabaseUnavailableError } from "@/lib/db-errors";
import { profileUserSelect } from "@/lib/user-selects";

export type SessionUser = {
  id: string;
  role: Role;
  status: UserStatus;
};

export async function getCurrentUser() {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: profileUserSelect
  });
}

export async function requireActiveUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.status !== UserStatus.ACTIVE) {
    redirect("/login?error=AccountUnavailable");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireActiveUser();

  if (user.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  return user;
}

export async function requireActiveApiUser() {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return {
      user: null,
      response: Response.json({ error: "Authentication required." }, { status: 401 })
    };
  }

  let user;

  try {
    user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: profileUserSelect
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return {
        user: null,
        response: databaseUnavailableResponse()
      };
    }

    throw error;
  }

  if (!user) {
    return {
      user: null,
      response: Response.json({ error: "Authentication required." }, { status: 401 })
    };
  }

  if (user.status === UserStatus.BLOCKED) {
    return {
      user: null,
      response: Response.json(
        { error: "This account is currently blocked." },
        { status: 403 }
      )
    };
  }

  if (user.status === UserStatus.REMOVED) {
    return {
      user: null,
      response: Response.json(
        { error: "This account has been removed." },
        { status: 403 }
      )
    };
  }

  return {
    user,
    response: null
  };
}

export async function requireAdminApiUser() {
  const result = await requireActiveApiUser();

  if (result.response) {
    return result;
  }

  if (result.user.role !== Role.ADMIN) {
    return {
      user: null,
      response: Response.json({ error: "Forbidden" }, { status: 403 })
    };
  }

  return result;
}

export function canEditUser(actor: SessionUser, targetUserId: string) {
  return actor.role === Role.ADMIN || actor.id === targetUserId;
}

export function forbiddenResponse() {
  return Response.json({ error: "Forbidden" }, { status: 403 });
}
