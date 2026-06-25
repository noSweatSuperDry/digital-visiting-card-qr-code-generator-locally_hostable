import crypto from "crypto";
import { prisma } from "@/lib/db";

export const DEFAULT_CARD_VIEW_DEDUP_WINDOW_SECONDS = 300;

export type CardViewMetadata = {
  referrer: string | null;
  userAgent: string | null;
  ipHash: string | null;
};

export function hashIp(ipAddress?: string | null) {
  if (!ipAddress) {
    return null;
  }

  const salt = process.env.NEXTAUTH_SECRET || "development-only-salt";

  return crypto
    .createHash("sha256")
    .update(`${salt}:${ipAddress}`)
    .digest("hex");
}

export function getCardViewDedupWindowMs() {
  const configured = Number(process.env.CARD_VIEW_DEDUP_WINDOW_SECONDS);
  const seconds =
    Number.isFinite(configured) && configured > 0
      ? configured
      : DEFAULT_CARD_VIEW_DEDUP_WINDOW_SECONDS;

  return seconds * 1000;
}

export function isWithinDedupWindow(
  viewedAt: Date,
  now = new Date(),
  windowMs = getCardViewDedupWindowMs()
) {
  return now.getTime() - viewedAt.getTime() < windowMs;
}

export function getCardViewMetadata(requestHeaders: Headers): CardViewMetadata {
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    null;

  return {
    referrer: requestHeaders.get("referer"),
    userAgent: requestHeaders.get("user-agent"),
    ipHash: hashIp(ipAddress)
  };
}

export async function recordCardView(userId: string, requestHeaders: Headers) {
  const metadata = getCardViewMetadata(requestHeaders);

  if (metadata.ipHash && metadata.userAgent) {
    const cutoff = new Date(Date.now() - getCardViewDedupWindowMs());
    const duplicate = await prisma.cardView.findFirst({
      where: {
        userId,
        ipHash: metadata.ipHash,
        userAgent: metadata.userAgent,
        viewedAt: {
          gte: cutoff
        }
      },
      select: {
        id: true
      }
    });

    if (duplicate) {
      return {
        recorded: false,
        reason: "duplicate" as const
      };
    }
  }

  await prisma.cardView.create({
    data: {
      userId,
      referrer: metadata.referrer,
      userAgent: metadata.userAgent,
      ipHash: metadata.ipHash
    }
  });

  return {
    recorded: true,
    reason: null
  };
}

export async function getUserViewStats(userId: string) {
  const [totalViews, lastView] = await Promise.all([
    prisma.cardView.count({ where: { userId } }),
    prisma.cardView.findFirst({
      where: { userId },
      orderBy: { viewedAt: "desc" }
    })
  ]);

  return {
    totalViews,
    lastViewedAt: lastView?.viewedAt ?? null
  };
}
