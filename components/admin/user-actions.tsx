"use client";

import { UserStatus } from "@prisma/client";
import { Ban, QrCode, RotateCcw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type UserActionsProps = {
  userId: string;
  status: UserStatus;
};

export function UserActions({ userId, status }: UserActionsProps) {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);

  async function mutate(path: string, method = "POST") {
    setIsBusy(true);

    try {
      const response = await fetch(path, { method });

      if (!response.ok) {
        const json = await response.json();
        throw new Error(json.error || "Action failed.");
      }

      router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === UserStatus.BLOCKED ? (
        <button
          className="btn btn-secondary"
          disabled={isBusy}
          onClick={() => mutate(`/api/users/${userId}/unblock`)}
          type="button"
        >
          <RotateCcw aria-hidden size={16} />
          Unblock
        </button>
      ) : (
        <button
          className="btn btn-secondary"
          disabled={isBusy || status === UserStatus.REMOVED}
          onClick={() => mutate(`/api/users/${userId}/block`)}
          type="button"
        >
          <Ban aria-hidden size={16} />
          Block
        </button>
      )}

      <button
        className="btn btn-secondary"
        disabled={isBusy || status === UserStatus.REMOVED}
        onClick={() => mutate(`/api/users/${userId}/qr`)}
        type="button"
      >
        <QrCode aria-hidden size={16} />
        QR
      </button>

      <button
        className="btn btn-danger"
        disabled={isBusy || status === UserStatus.REMOVED}
        onClick={() => {
          if (window.confirm("Remove this user from the system?")) {
            mutate(`/api/users/${userId}`, "DELETE");
          }
        }}
        type="button"
      >
        <Trash2 aria-hidden size={16} />
        Remove
      </button>
    </div>
  );
}
