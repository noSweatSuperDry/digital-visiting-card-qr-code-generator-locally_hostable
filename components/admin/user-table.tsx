import type { Role, UserStatus } from "@prisma/client";
import { Eye, Pencil } from "lucide-react";
import Link from "next/link";
import { UserActions } from "@/components/admin/user-actions";
import { getLastCardViewLabel } from "@/components/admin/user-table-utils";

export type AdminTableUser = {
  id: string;
  name: string;
  email: string;
  position?: string | null;
  role: Role;
  status: UserStatus;
  cardSlug: string;
  createdAt: Date;
  cardViews: Array<{
    viewedAt: Date;
  }>;
  _count: {
    cardViews: number;
  };
};

type UserTableProps = {
  users: AdminTableUser[];
};

export function UserTable({ users }: UserTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80">
      <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
        <thead className="bg-paper text-xs uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Position</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Views</th>
            <th className="px-4 py-3">Last view</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr className="border-t border-[rgba(20,33,61,0.08)]" key={user.id}>
              <td className="px-4 py-3 font-black text-ink">{user.name}</td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3">{user.position || "-"}</td>
              <td className="px-4 py-3">{user.role}</td>
              <td className="px-4 py-3">{user.status}</td>
              <td className="px-4 py-3">{user._count.cardViews}</td>
              <td className="px-4 py-3">{getLastCardViewLabel(user)}</td>
              <td className="px-4 py-3">{user.createdAt.toLocaleDateString()}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  <Link
                    className="btn btn-secondary"
                    href={`/card/${user.cardSlug}?preview=1`}
                    target="_blank"
                  >
                    <Eye aria-hidden size={16} />
                    View
                  </Link>
                  <Link className="btn btn-secondary" href={`/admin/users/${user.id}`}>
                    <Pencil aria-hidden size={16} />
                    Edit
                  </Link>
                  <UserActions status={user.status} userId={user.id} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
