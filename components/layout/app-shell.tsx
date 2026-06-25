import { Role } from "@prisma/client";
import { BadgeCheck, LayoutDashboard, QrCode, Shield, UserRound } from "lucide-react";
import Link from "next/link";
import { SignOutButton } from "@/components/layout/sign-out-button";

type AppShellProps = {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    role: Role;
  };
};

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard/qr", label: "QR Code", icon: QrCode }
];

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[rgba(20,33,61,0.12)] bg-white/82">
        <div className="page-shell flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <Link className="flex items-center gap-3 font-black" href="/dashboard">
            <span className="flex size-10 items-center justify-center rounded-lg bg-ink text-white">
              <BadgeCheck aria-hidden size={22} />
            </span>
            <span className="text-lg">your_company_name QR ID</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-sm leading-tight text-slate-600">
              <div className="font-bold text-ink">{user.name}</div>
              <div>{user.email}</div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="page-shell grid gap-8 py-8 md:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                className="btn btn-secondary justify-start whitespace-nowrap"
                href={item.href}
                key={item.href}
              >
                <Icon aria-hidden size={18} />
                {item.label}
              </Link>
            );
          })}

          {user.role === Role.ADMIN ? (
            <Link className="btn btn-secondary justify-start whitespace-nowrap" href="/admin">
              <Shield aria-hidden size={18} />
              Admin
            </Link>
          ) : null}
        </nav>

        <main>{children}</main>
      </div>
    </div>
  );
}
