import { DigitalCard } from "@/components/card/digital-card";
import { AppShell } from "@/components/layout/app-shell";
import { QrPanel } from "@/components/qr/qr-panel";
import { requireActiveUser } from "@/lib/permissions";
import { getCardUrl } from "@/lib/qr";

export default async function QrPage() {
  const user = await requireActiveUser();
  const publicUrl = getCardUrl(user.cardSlug);

  return (
    <AppShell user={user}>
      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <QrPanel
          initialQrCodeUrl={user.qrCodeUrl}
          publicUrl={publicUrl}
          userId={user.id}
        />
        <aside className="xl:sticky xl:top-6 xl:self-start">
          <DigitalCard user={user} publicUrl={publicUrl} />
        </aside>
      </div>
    </AppShell>
  );
}
