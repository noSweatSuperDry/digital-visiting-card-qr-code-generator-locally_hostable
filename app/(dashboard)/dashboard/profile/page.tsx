import { Role } from "@prisma/client";
import { DigitalCard } from "@/components/card/digital-card";
import { ProfileForm } from "@/components/forms/profile-form";
import { AppShell } from "@/components/layout/app-shell";
import { requireActiveUser } from "@/lib/permissions";
import { getCardUrl } from "@/lib/qr";

export default async function ProfilePage() {
  const user = await requireActiveUser();

  return (
    <AppShell user={user}>
      <div className="grid gap-6">
        <section>
          <h1 className="text-3xl font-black">Profile</h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold text-slate-600">
            Update the details shown on your QR digital ID card.
          </p>
        </section>

        <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
          <ProfileForm profile={user} canManageRole={user.role === Role.ADMIN} />
          <aside className="xl:sticky xl:top-6 xl:self-start">
            <DigitalCard user={user} publicUrl={getCardUrl(user.cardSlug)} />
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
