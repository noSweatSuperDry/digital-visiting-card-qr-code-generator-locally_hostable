import { UserStatus } from "@prisma/client";

export function getBlockUserStatusError(status: UserStatus) {
  if (status === UserStatus.REMOVED) {
    return "Removed users cannot be blocked.";
  }

  return null;
}

export function getUnblockUserStatusError(status: UserStatus) {
  if (status === UserStatus.REMOVED) {
    return "Removed users cannot be unblocked.";
  }

  return null;
}

export function getQrGenerationStatusError(status: UserStatus) {
  if (status === UserStatus.REMOVED) {
    return "Removed users cannot regenerate QR codes.";
  }

  return null;
}

export function getProfileStatusChangeError(
  currentStatus: UserStatus,
  nextStatus?: UserStatus
) {
  if (!nextStatus || currentStatus === nextStatus) {
    return null;
  }

  if (currentStatus === UserStatus.REMOVED && nextStatus !== UserStatus.REMOVED) {
    return "Removed users cannot be reactivated from profile editing.";
  }

  return null;
}

export function getProfileStatusUpdateData(
  currentStatus: UserStatus,
  nextStatus?: UserStatus,
  now = new Date()
) {
  if (!nextStatus || currentStatus === nextStatus) {
    return {};
  }

  if (nextStatus === UserStatus.REMOVED) {
    return {
      status: UserStatus.REMOVED,
      removedAt: now
    };
  }

  return {
    status: nextStatus,
    removedAt: null
  };
}
