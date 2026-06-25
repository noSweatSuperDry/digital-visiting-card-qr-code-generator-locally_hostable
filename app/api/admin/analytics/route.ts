import { UserStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { withDatabaseUnavailableResponse } from "@/lib/db-errors";
import { requireAdminApiUser } from "@/lib/permissions";

export async function GET() {
  const auth = await requireAdminApiUser();

  if (auth.response) {
    return auth.response;
  }

  return withDatabaseUnavailableResponse(async () => {
    const [
      totalUsers,
      activeUsers,
      blockedUsers,
      removedUsers,
      totalCardViews,
      cardViewsPerUser,
      recentCardViews
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
      prisma.user.count({ where: { status: UserStatus.BLOCKED } }),
      prisma.user.count({ where: { status: UserStatus.REMOVED } }),
      prisma.cardView.count(),
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          cardSlug: true,
          status: true,
          _count: {
            select: { cardViews: true }
          },
          cardViews: {
            orderBy: { viewedAt: "desc" },
            select: { viewedAt: true },
            take: 1
          }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.cardView.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              cardSlug: true
            }
          }
        },
        orderBy: { viewedAt: "desc" },
        take: 20
      })
    ]);

    return Response.json({
      totals: {
        totalUsers,
        activeUsers,
        blockedUsers,
        removedUsers,
        totalCardViews
      },
      cardViewsPerUser: cardViewsPerUser.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        cardSlug: user.cardSlug,
        status: user.status,
        totalViews: user._count.cardViews,
        lastViewedAt: user.cardViews[0]?.viewedAt ?? null
      })),
      recentCardViews: recentCardViews.map((view) => ({
        id: view.id,
        viewedAt: view.viewedAt,
        referrer: view.referrer,
        userAgent: view.userAgent,
        user: view.user
      }))
    });
  });
}
