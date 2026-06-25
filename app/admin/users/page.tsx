import { Role, UserStatus } from "@prisma/client";
import { Search } from "lucide-react";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { AppShell } from "@/components/layout/app-shell";
import { UserTable } from "@/components/admin/user-table";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { adminUserListSelect } from "@/lib/user-selects";

type AdminUsersPageProps = {
  searchParams: Promise<{
    search?: string;
    role?: string;
    status?: string;
  }>;
};

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const search = params.search?.trim();
  const role = Object.values(Role).includes(params.role as Role)
    ? (params.role as Role)
    : undefined;
  const status = Object.values(UserStatus).includes(params.status as UserStatus)
    ? (params.status as UserStatus)
    : undefined;

  const users = await prisma.user.findMany({
    where: {
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { position: { contains: search, mode: "insensitive" } },
              { cardSlug: { contains: search, mode: "insensitive" } }
            ]
          }
        : {})
    },
    select: adminUserListSelect,
    orderBy: { createdAt: "desc" }
  });

  return (
    <AppShell user={admin}>
      <div className="grid gap-6">
        <section>
          <h1 className="text-3xl font-black">Users</h1>
        </section>

        <CreateUserForm />

        <form className="grid gap-3 rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-4 md:grid-cols-[1fr_160px_160px_auto]">
          <label className="field-label">
            Search
            <input
              className="field-input"
              defaultValue={search || ""}
              name="search"
              placeholder="Name, email, title, slug"
            />
          </label>
          <label className="field-label">
            Role
            <select className="field-input" defaultValue={role || ""} name="role">
              <option value="">All</option>
              <option value={Role.ADMIN}>Admin</option>
              <option value={Role.USER}>User</option>
            </select>
          </label>
          <label className="field-label">
            Status
            <select className="field-input" defaultValue={status || ""} name="status">
              <option value="">All</option>
              <option value={UserStatus.ACTIVE}>Active</option>
              <option value={UserStatus.BLOCKED}>Blocked</option>
              <option value={UserStatus.REMOVED}>Removed</option>
            </select>
          </label>
          <button className="btn btn-primary self-end" type="submit">
            <Search aria-hidden size={18} />
            Search
          </button>
        </form>

        <UserTable users={users} />
      </div>
    </AppShell>
  );
}
