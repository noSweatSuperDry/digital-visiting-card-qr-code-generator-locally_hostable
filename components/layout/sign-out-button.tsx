"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      className="btn btn-secondary"
      onClick={() => signOut({ callbackUrl: "/login" })}
      type="button"
      title="Sign out"
    >
      <LogOut aria-hidden size={18} />
      <span>Sign out</span>
    </button>
  );
}
