"use client";

import { Role } from "@prisma/client";
import { Loader2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function CreateUserForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("name") || "");
    const payload = {
      name: fullName,
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      position: String(formData.get("position") || ""),
      companyName: String(formData.get("companyName") || ""),
      cardSlug: String(formData.get("cardSlug") || slugify(fullName)),
      role: String(formData.get("role") || Role.USER),
      socials: []
    };

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.issues?.[0]?.message || json.error || "User create failed.");
      }

      event.currentTarget.reset();
      setName("");
      setStatus("Created.");
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "User create failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="grid gap-3 rounded-lg border border-[rgba(20,33,61,0.12)] bg-white/80 p-4 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_120px_auto]"
      onSubmit={onSubmit}
    >
      <label className="field-label">
        Name
        <input
          className="field-input"
          name="name"
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <label className="field-label">
        Email
        <input className="field-input" name="email" required type="email" />
      </label>
      <label className="field-label">
        Password
        <input className="field-input" name="password" required type="password" />
      </label>
      <label className="field-label">
        Position
        <input className="field-input" name="position" required />
      </label>
      <label className="field-label">
        Slug
        <input
          className="field-input"
          name="cardSlug"
          placeholder={slugify(name) || "first-last"}
        />
      </label>
      <label className="field-label">
        Role
        <select className="field-input" defaultValue={Role.USER} name="role">
          <option value={Role.USER}>User</option>
          <option value={Role.ADMIN}>Admin</option>
        </select>
      </label>
      <div className="flex items-end">
        <button className="btn btn-primary w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <Loader2 aria-hidden className="animate-spin" size={18} />
          ) : (
            <UserPlus aria-hidden size={18} />
          )}
          Add
        </button>
      </div>
      {status ? (
        <p className="text-sm font-bold text-slate-700 lg:col-span-full">{status}</p>
      ) : null}
    </form>
  );
}
