import { UserStatus } from "@prisma/client";

export type PublicCardSocial = {
  id: string;
  platform: string;
  label: string | null;
  url: string;
  icon: string | null;
};

export type PublicCardUser = {
  email: string;
  name: string;
  position: string | null;
  phone: string | null;
  companyName: string | null;
  website: string | null;
  imageUrl: string | null;
  companyLogoUrl: string | null;
  cardSlug: string;
  socials: PublicCardSocial[];
};

export type PublicCardUserRecord = PublicCardUser & {
  status: UserStatus;
};

export type PublicCardState =
  | {
      type: "active";
    }
  | {
      type: "blocked";
      status: 403;
      message: "This card is currently unavailable.";
    }
  | {
      type: "not-found";
      status: 404;
      message: "Card not found.";
    };

export function getPublicCardState(
  user: { status: UserStatus } | null | undefined
): PublicCardState {
  if (!user || user.status === UserStatus.REMOVED) {
    return {
      type: "not-found",
      status: 404,
      message: "Card not found."
    };
  }

  if (user.status === UserStatus.BLOCKED) {
    return {
      type: "blocked",
      status: 403,
      message: "This card is currently unavailable."
    };
  }

  return {
    type: "active"
  };
}

export function toPublicCardUser(user: PublicCardUserRecord): PublicCardUser {
  return {
    email: user.email,
    name: user.name,
    position: user.position,
    phone: user.phone,
    companyName: user.companyName,
    website: user.website,
    imageUrl: user.imageUrl,
    companyLogoUrl: user.companyLogoUrl,
    cardSlug: user.cardSlug,
    socials: user.socials.map((social) => ({
      id: social.id,
      platform: social.platform,
      label: social.label,
      url: social.url,
      icon: social.icon
    }))
  };
}
