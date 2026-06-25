"use client";

import { Loader2, LogIn } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState(
    searchParams.get("error") === "AccountUnavailable"
      ? "This account is not available."
      : ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const response = await signIn("credentials", {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      redirect: false
    });

    setIsSubmitting(false);

    if (!response?.ok) {
      setError(
        response?.error === "DatabaseUnavailable"
          ? "Database is unavailable. Configure DATABASE_URL before signing in."
          : "Check your email and password, then try again."
      );
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <label className="field-label">
        Email
        <input
          autoComplete="email"
          className="field-input"
          name="email"
          placeholder="admin@example.com"
          required
          type="email"
        />
      </label>

      <label className="field-label">
        Password
        <input
          autoComplete="current-password"
          className="field-input"
          name="password"
          placeholder="Admin123!"
          required
          type="password"
        />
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
          <LogIn aria-hidden size={18} />
        )}
        Sign in
      </button>
    </form>
  );
}
