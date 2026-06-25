import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { withDatabaseUnavailableResponse } from "@/lib/db-errors";
import { getPublicCardState, toPublicCardUser } from "@/lib/public-card";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;

  return withDatabaseUnavailableResponse(async () => {
    const user = await prisma.user.findUnique({
      where: { cardSlug: slug },
      select: {
        email: true,
        name: true,
        position: true,
        phone: true,
        companyName: true,
        website: true,
        imageUrl: true,
        companyLogoUrl: true,
        cardSlug: true,
        status: true,
        socials: {
          select: {
            id: true,
            platform: true,
            label: true,
            url: true,
            icon: true
          }
        }
      }
    });

    if (!user) {
      const redirectEntry = await prisma.slugRedirect.findUnique({
        where: { oldSlug: slug }
      });

      if (redirectEntry) {
        return Response.json(
          { redirectTo: `/card/${redirectEntry.newSlug}` },
          { status: 308 }
        );
      }

      return Response.json({ error: "Card not found." }, { status: 404 });
    }

    const state = getPublicCardState(user);

    if (state.type !== "active") {
      return Response.json({ error: state.message }, { status: state.status });
    }

    return Response.json({ user: toPublicCardUser(user) });
  });
}
