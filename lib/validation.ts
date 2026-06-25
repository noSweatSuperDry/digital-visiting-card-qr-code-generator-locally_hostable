import { Role, UserStatus } from "@prisma/client";
import { z } from "zod";

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const phonePattern = /^[+()0-9\s.-]{7,32}$/;

const optionalString = (max = 300) =>
  z.preprocess(
    (value) =>
      value === null ||
      (typeof value === "string" && value.trim() === "")
        ? undefined
        : value,
    z.string().trim().max(max).optional()
  );

const optionalUrl = z.preprocess(
  (value) =>
    value === null || (typeof value === "string" && value.trim() === "")
      ? undefined
      : value,
  z.string().trim().url().max(500).optional()
);

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128)
});

export const socialLinkSchema = z.object({
  id: optionalString(80),
  platform: z.string().trim().min(2).max(40),
  label: optionalString(80),
  url: z.string().trim().url().max(500),
  icon: optionalString(80)
});

export const profileBaseSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(120),
  position: z.string().trim().min(2).max(120),
  phone: z.preprocess(
    (value) =>
      value === null || (typeof value === "string" && value.trim() === "")
        ? undefined
        : value,
    z.string().trim().regex(phonePattern).optional()
  ),
  companyName: optionalString(120),
  website: optionalUrl,
  imageUrl: optionalUrl.or(z.string().startsWith("/uploads/").max(300)),
  companyLogoUrl: optionalUrl.or(z.string().startsWith("/uploads/").max(300)),
  cardSlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(60)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens."),
  socials: z.array(socialLinkSchema).max(12).default([])
});

export const profileUpdateSchema = profileBaseSchema.refine(
  (value) => value.email || value.phone,
  {
    message: "Email or phone is required.",
    path: ["email"]
  }
);

export const adminPatchSchema = z.object({
  role: z.nativeEnum(Role).optional(),
  status: z.nativeEnum(UserStatus).optional()
});

export const createUserSchema = profileBaseSchema
  .extend({
    password: z.string().min(8).max(128),
    role: z.nativeEnum(Role).default(Role.USER),
    status: z.nativeEnum(UserStatus).default(UserStatus.ACTIVE)
  })
  .refine((value) => value.email || value.phone, {
    message: "Email or phone is required.",
    path: ["email"]
  });

export const registrationSchema = profileBaseSchema
  .extend({
    password: z.string().min(8).max(128)
  })
  .refine((value) => value.email || value.phone, {
    message: "Email or phone is required.",
    path: ["email"]
  });

export function formatZodErrors(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}
