import { UserStatus } from "@prisma/client";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { DigitalCard } from "@/components/card/digital-card";
import { recordCardView } from "@/lib/analytics";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getCardUrl } from "@/lib/qr";
import { socialLinkPublicSelect } from "@/lib/user-selects";

type PublicCardPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export default async function PublicCardPage({
  params,
  searchParams
}: PublicCardPageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const user = await prisma.user.findUnique({
    where: { cardSlug: slug },
    select: {
      id: true,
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
        select: socialLinkPublicSelect
      }
    }
  });

  if (!user) {
    const redirectEntry = await prisma.slugRedirect.findUnique({
      where: { oldSlug: slug }
    });

    if (redirectEntry) {
      redirect(`/card/${redirectEntry.newSlug}`);
    }

    notFound();
  }

  if (user.status === UserStatus.REMOVED) {
    notFound();
  }

  if (user.status === UserStatus.BLOCKED) {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-10">
        <section className="surface w-full max-w-sm rounded-lg p-6 text-center">
          <h1 className="text-2xl font-black">This card is currently unavailable.</h1>
        </section>
      </main>
    );
  }

  const session = await getAuthSession();
  const isAdminPreview = preview === "1" && session?.user?.role === "ADMIN";

  if (!isAdminPreview) {
    await recordCardView(user.id, await headers());
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <DigitalCard user={user} publicUrl={getCardUrl(user.cardSlug)} />
    </main>
  );
}
