"use client";

import { Role, UserStatus } from "@prisma/client";
import { Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import type { CardSocial } from "@/components/card/digital-card";

export type ProfileFormValue = {
  id: string;
  email: string;
  name: string;
  position?: string | null;
  phone?: string | null;
  companyName?: string | null;
  website?: string | null;
  imageUrl?: string | null;
  companyLogoUrl?: string | null;
  cardSlug: string;
  role: Role;
  status: UserStatus;
  socials: CardSocial[];
};

type ProfileFormProps = {
  profile: ProfileFormValue;
  canManageRole?: boolean;
};

const socialPlatforms = [
  "linkedin",
  "facebook",
  "instagram",
  "x",
  "whatsapp",
  "telegram",
  "github",
  "website",
  "email",
  "phone"
];

export function ProfileForm({ profile, canManageRole = false }: ProfileFormProps) {
  const router = useRouter();
  const [form, setForm] = useState(profile);
  const [socials, setSocials] = useState(profile.socials);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function setField(field: keyof ProfileFormValue, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function setSocial(index: number, field: keyof CardSocial, value: string) {
    setSocials((current) =>
      current.map((social, socialIndex) =>
        socialIndex === index ? { ...social, [field]: value } : social
      )
    );
  }

  function onFileChange(
    event: ChangeEvent<HTMLInputElement>,
    setter: (file: File | null) => void
  ) {
    setter(event.target.files?.[0] ?? null);
  }

  async function uploadFile(file: File) {
    const data = new FormData();
    data.append("file", file);

    const response = await fetch("/api/uploads", {
      method: "POST",
      body: data
    });

    const json = await response.json();

    if (!response.ok) {
      throw new Error(json.error || "Image upload failed.");
    }

    return json.url as string;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    try {
      const payload = {
        ...form,
        imageUrl: imageFile ? await uploadFile(imageFile) : form.imageUrl,
        companyLogoUrl: logoFile ? await uploadFile(logoFile) : form.companyLogoUrl,
        socials: socials
          .filter((social) => social.platform.trim() && social.url.trim())
          .map(({ id: _id, ...social }) => social)
      };

      const response = await fetch(`/api/users/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.issues?.[0]?.message || json.error || "Profile save failed."
        );
      }

      setForm(json.user);
      setSocials(json.user.socials);
      setImageFile(null);
      setLogoFile(null);
      setStatus("Saved.");
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Profile save failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-6" onSubmit={onSubmit}>
      <section className="grid gap-4 rounded-lg border border-[rgba(20,33,61,0.1)] bg-white/72 p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="field-label">
            Full name
            <input
              className="field-input"
              onChange={(event) => setField("name", event.target.value)}
              required
              value={form.name}
            />
          </label>

          <label className="field-label">
            Email
            <input
              className="field-input"
              onChange={(event) => setField("email", event.target.value)}
              required
              type="email"
              value={form.email}
            />
          </label>

          <label className="field-label">
            Position
            <input
              className="field-input"
              onChange={(event) => setField("position", event.target.value)}
              required
              value={form.position || ""}
            />
          </label>

          <label className="field-label">
            Phone
            <input
              className="field-input"
              onChange={(event) => setField("phone", event.target.value)}
              value={form.phone || ""}
            />
          </label>

          <label className="field-label">
            Company
            <input
              className="field-input"
              onChange={(event) => setField("companyName", event.target.value)}
              value={form.companyName || ""}
            />
          </label>

          <label className="field-label">
            Website
            <input
              className="field-input"
              onChange={(event) => setField("website", event.target.value)}
              type="url"
              value={form.website || ""}
            />
          </label>

          <label className="field-label">
            Public slug
            <input
              className="field-input"
              onChange={(event) => setField("cardSlug", event.target.value)}
              pattern="[a-z0-9-]{3,60}"
              required
              value={form.cardSlug}
            />
            <span className="text-xs font-semibold text-amber-700">
              Existing QR links redirect from the old slug after a change.
            </span>
          </label>

          {canManageRole ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field-label">
                Role
                <select
                  className="field-input"
                  onChange={(event) => setField("role", event.target.value)}
                  value={form.role}
                >
                  <option value={Role.USER}>User</option>
                  <option value={Role.ADMIN}>Admin</option>
                </select>
              </label>
              <label className="field-label">
                Status
                <select
                  className="field-input"
                  onChange={(event) => setField("status", event.target.value)}
                  value={form.status}
                >
                  <option value={UserStatus.ACTIVE}>Active</option>
                  <option value={UserStatus.BLOCKED}>Blocked</option>
                  <option value={UserStatus.REMOVED}>Removed</option>
                </select>
              </label>
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="field-label">
            Profile image URL
            <input
              className="field-input"
              onChange={(event) => setField("imageUrl", event.target.value)}
              value={form.imageUrl || ""}
            />
          </label>
          <label className="field-label">
            Company logo URL
            <input
              className="field-input"
              onChange={(event) => setField("companyLogoUrl", event.target.value)}
              value={form.companyLogoUrl || ""}
            />
          </label>
          <label className="field-label">
            Upload profile image
            <span className="btn btn-secondary justify-start">
              <Upload aria-hidden size={17} />
              <input
                accept="image/jpeg,image/png,image/webp"
                className="w-full text-sm"
                onChange={(event) => onFileChange(event, setImageFile)}
                type="file"
              />
            </span>
          </label>
          <label className="field-label">
            Upload company logo
            <span className="btn btn-secondary justify-start">
              <Upload aria-hidden size={17} />
              <input
                accept="image/jpeg,image/png,image/webp"
                className="w-full text-sm"
                onChange={(event) => onFileChange(event, setLogoFile)}
                type="file"
              />
            </span>
          </label>
        </div>
      </section>

      <section className="grid gap-3 rounded-lg border border-[rgba(20,33,61,0.1)] bg-white/72 p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-black">Social links</h2>
          <button
            className="btn btn-secondary"
            onClick={() =>
              setSocials((current) => [
                ...current,
                { platform: "linkedin", label: "", url: "" }
              ])
            }
            type="button"
          >
            <Plus aria-hidden size={17} />
            Add
          </button>
        </div>

        <div className="grid gap-3">
          {socials.map((social, index) => (
            <div
              className="grid gap-2 rounded-lg border border-[rgba(20,33,61,0.1)] bg-paper p-3 md:grid-cols-[150px_1fr_1.4fr_44px]"
              key={`${social.id || "new"}-${index}`}
            >
              <select
                className="field-input"
                onChange={(event) => setSocial(index, "platform", event.target.value)}
                value={social.platform}
              >
                {socialPlatforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
              <input
                className="field-input"
                onChange={(event) => setSocial(index, "label", event.target.value)}
                placeholder="Label"
                value={social.label || ""}
              />
              <input
                className="field-input"
                onChange={(event) => setSocial(index, "url", event.target.value)}
                placeholder="https://"
                type="url"
                value={social.url}
              />
              <button
                className="btn btn-danger aspect-square p-0"
                onClick={() =>
                  setSocials((current) =>
                    current.filter((_social, socialIndex) => socialIndex !== index)
                  )
                }
                title="Remove social link"
                type="button"
              >
                <Trash2 aria-hidden size={17} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <Loader2 aria-hidden className="animate-spin" size={18} />
          ) : (
            <Save aria-hidden size={18} />
          )}
          Save
        </button>
        {status ? <p className="text-sm font-bold text-slate-700">{status}</p> : null}
      </div>
    </form>
  );
}
