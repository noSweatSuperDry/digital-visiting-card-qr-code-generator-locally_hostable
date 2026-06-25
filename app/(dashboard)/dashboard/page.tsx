import { Eye, IdCard, QrCode, Settings } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { getUserViewStats } from "@/lib/analytics";
import { requireActiveUser } from "@/lib/permissions";
import { getCardUrl } from "@/lib/qr";

export default async function DashboardPage() {
  const user = await requireActiveUser();
  const stats = await getUserViewStats(user.id);
  const publicUrl = getCardUrl(user.cardSlug);

  return (
    <AppShell user={user}>
      <div className="grid gap-6">
        <section>
          <h1 className="text-3xl font-black">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm font-semibold text-slate-600">
            Manage your company card, QR code, and public profile.
          </p>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <Eye aria-hidden size={17} />
              Views
            </div>
            <div className="mt-2 text-3xl font-black">{stats.totalViews}</div>
          </div>
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <IdCard aria-hidden size={17} />
              Status
            </div>
            <div className="mt-2 text-3xl font-black">{user.status}</div>
          </div>
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <QrCode aria-hidden size={17} />
              QR
            </div>
            <div className="mt-2 text-3xl font-black">
              {user.qrCodeUrl ? "Ready" : "New"}
            </div>
          </div>
        </section>

        <section className="grid gap-3 rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-5">
          <h2 className="text-lg font-black">Public card</h2>
          <a
            className="break-all text-sm font-bold text-mint underline decoration-2 underline-offset-4"
            href={publicUrl}
            rel="noreferrer"
            target="_blank"
          >
            {publicUrl}
          </a>
          <p className="text-sm font-semibold text-slate-600">
            Last viewed:{" "}
            {stats.lastViewedAt ? stats.lastViewedAt.toLocaleString() : "No views yet"}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/dashboard/profile">
              <Settings aria-hidden size={18} />
              Edit profile
            </Link>
            <Link className="btn btn-secondary" href="/dashboard/qr">
              <QrCode aria-hidden size={18} />
              QR code
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
