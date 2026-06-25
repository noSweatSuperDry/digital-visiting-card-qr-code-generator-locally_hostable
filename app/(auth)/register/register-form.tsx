"use client";

import { Loader2, UserPlus } from "lucide-react";
import { signIn } from "next-auth/react";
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

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const fullName = String(formData.get("name") || "");
    const payload = {
      name: fullName,
      email,
      password,
      position: String(formData.get("position") || ""),
      phone: String(formData.get("phone") || ""),
      companyName: String(formData.get("companyName") || ""),
      website: String(formData.get("website") || ""),
      cardSlug: String(formData.get("cardSlug") || slugify(fullName)),
      socials: []
    };

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await response.json();

      if (!response.ok) {
        const message =
          response.status === 503
            ? "Database is unavailable. Configure DATABASE_URL before creating accounts."
            : json.issues?.[0]?.message || json.error || "Registration failed.";

        throw new Error(message);
      }

      const signInResponse = await signIn("credentials", {
        email,
        password,
        redirect: false
      });

      if (!signInResponse?.ok) {
        router.push("/login");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <label className="field-label">
        Full name
        <input
          autoComplete="name"
          className="field-input"
          name="name"
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>

      <label className="field-label">
        Position
        <input
          autoComplete="organization-title"
          className="field-input"
          name="position"
          required
        />
      </label>

      <label className="field-label">
        Email
        <input
          autoComplete="email"
          className="field-input"
          name="email"
          required
          type="email"
        />
      </label>

      <label className="field-label">
        Password
        <input
          autoComplete="new-password"
          className="field-input"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>

      <label className="field-label">
        Public slug
        <input
          className="field-input"
          name="cardSlug"
          pattern="[a-z0-9-]{3,60}"
          placeholder={slugify(name) || "first-last"}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field-label">
          Phone
          <input autoComplete="tel" className="field-input" name="phone" />
        </label>
        <label className="field-label">
          Company
          <input
            autoComplete="organization"
            className="field-input"
            name="companyName"
          />
        </label>
      </div>

      <label className="field-label">
        Website
        <input className="field-input" name="website" placeholder="https://" type="url" />
      </label>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      ) : null}

      <button className="btn btn-primary" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <Loader2 aria-hidden className="animate-spin" size={18} />
        ) : (
          <UserPlus aria-hidden size={18} />
        )}
        Create account
      </button>
    </form>
  );
}
