import { UserStatus } from "@prisma/client";
import { Activity, Ban, Eye, Users } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  const [
    totalUsers,
    activeUsers,
    blockedUsers,
    removedUsers,
    totalViews,
    recentUsers,
    recentViews
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: UserStatus.ACTIVE } }),
    prisma.user.count({ where: { status: UserStatus.BLOCKED } }),
    prisma.user.count({ where: { status: UserStatus.REMOVED } }),
    prisma.cardView.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        _count: {
          select: {
            cardViews: true
          }
        }
      }
    }),
    prisma.cardView.findMany({
      orderBy: { viewedAt: "desc" },
      take: 5,
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    })
  ]);

  return (
    <AppShell user={admin}>
      <div className="grid gap-6">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black">Admin</h1>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Users, QR codes, and card usage.
            </p>
          </div>
          <Link className="btn btn-primary" href="/admin/users">
            <Users aria-hidden size={18} />
            Users
          </Link>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <Users aria-hidden size={17} />
              Total users
            </div>
            <div className="mt-2 text-3xl font-black">{totalUsers}</div>
          </div>
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <Activity aria-hidden size={17} />
              Active
            </div>
            <div className="mt-2 text-3xl font-black">{activeUsers}</div>
          </div>
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <Ban aria-hidden size={17} />
              Blocked
            </div>
            <div className="mt-2 text-3xl font-black">{blockedUsers}</div>
          </div>
          <div className="stat-tile">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
              <Eye aria-hidden size={17} />
              Views
            </div>
            <div className="mt-2 text-3xl font-black">{totalViews}</div>
            <p className="mt-1 text-xs font-bold text-slate-500">
              Removed users: {removedUsers}
            </p>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <div className="rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-5">
            <h2 className="text-lg font-black">Recently created cards</h2>
            <div className="mt-4 grid gap-3">
              {recentUsers.map((user) => (
                <Link
                  className="rounded-lg border border-[rgba(20,33,61,0.1)] bg-paper p-3"
                  href={`/admin/users/${user.id}`}
                  key={user.id}
                >
                  <div className="font-black">{user.name}</div>
                  <div className="text-sm font-semibold text-slate-600">
                    {user.email} - {user._count.cardViews} views
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-5">
            <h2 className="text-lg font-black">Recently used cards</h2>
            <div className="mt-4 grid gap-3">
              {recentViews.map((view) => (
                <Link
                  className="rounded-lg border border-[rgba(20,33,61,0.1)] bg-paper p-3"
                  href={`/admin/users/${view.userId}`}
                  key={view.id}
                >
                  <div className="font-black">{view.user.name}</div>
                  <div className="text-sm font-semibold text-slate-600">
                    {view.viewedAt.toLocaleString()}
                  </div>
                </Link>
              ))}
              {recentViews.length === 0 ? (
                <p className="text-sm font-semibold text-slate-600">No views yet.</p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
