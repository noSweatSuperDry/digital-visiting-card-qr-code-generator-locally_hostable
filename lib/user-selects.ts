import { Prisma } from "@prisma/client";

export const socialLinkPublicSelect = {
  id: true,
  platform: true,
  label: true,
  url: true,
  icon: true
} satisfies Prisma.SocialLinkSelect;

export const profileUserSelect = {
  id: true,
  email: true,
  role: true,
  status: true,
  name: true,
  position: true,
  phone: true,
  companyName: true,
  website: true,
  imageUrl: true,
  companyLogoUrl: true,
  cardSlug: true,
  qrCodeUrl: true,
  createdAt: true,
  updatedAt: true,
  removedAt: true,
  socials: {
    select: socialLinkPublicSelect
  }
} satisfies Prisma.UserSelect;

export const profileUserWithCountSelect = {
  ...profileUserSelect,
  _count: {
    select: {
      cardViews: true
    }
  }
} satisfies Prisma.UserSelect;

export const adminUserListSelect = {
  id: true,
  name: true,
  email: true,
  position: true,
  role: true,
  status: true,
  cardSlug: true,
  createdAt: true,
  cardViews: {
    orderBy: {
      viewedAt: "desc"
    },
    select: {
      viewedAt: true
    },
    take: 1
  },
  _count: {
    select: {
      cardViews: true
    }
  }
} satisfies Prisma.UserSelect;

export type ProfileUser = Prisma.UserGetPayload<{
  select: typeof profileUserSelect;
}>;

export type ProfileUserWithCount = Prisma.UserGetPayload<{
  select: typeof profileUserWithCountSelect;
}>;

export type AdminUserListItem = Prisma.UserGetPayload<{
  select: typeof adminUserListSelect;
}>;
