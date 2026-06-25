import { notFound } from "next/navigation";
import { DigitalCard } from "@/components/card/digital-card";
import { ProfileForm } from "@/components/forms/profile-form";
import { AppShell } from "@/components/layout/app-shell";
import { UserActions } from "@/components/admin/user-actions";
import { QrPanel } from "@/components/qr/qr-panel";
import { getUserViewStats } from "@/lib/analytics";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { getCardUrl } from "@/lib/qr";
import { profileUserSelect } from "@/lib/user-selects";

type AdminUserDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminUserDetailPage({
  params
}: AdminUserDetailPageProps) {
  const admin = await requireAdmin();
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: profileUserSelect
  });

  if (!user) {
    notFound();
  }

  const stats = await getUserViewStats(user.id);
  const publicUrl = getCardUrl(user.cardSlug);

  return (
    <AppShell user={admin}>
      <div className="grid gap-6">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black">{user.name}</h1>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              {user.email} - {stats.totalViews} views
            </p>
          </div>
          <UserActions status={user.status} userId={user.id} />
        </section>

        <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
          <ProfileForm canManageRole profile={user} />
          <aside className="grid gap-4 xl:sticky xl:top-6 xl:self-start">
            <DigitalCard user={user} publicUrl={publicUrl} />
            <QrPanel
              compact
              initialQrCodeUrl={user.qrCodeUrl}
              publicUrl={publicUrl}
              userId={user.id}
            />
            <a
              className="btn btn-secondary"
              href={`/card/${user.cardSlug}?preview=1`}
              target="_blank"
            >
              Open public card
            </a>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
