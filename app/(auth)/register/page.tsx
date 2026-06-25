import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/app/(auth)/register/register-form";
import { getAuthSession } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await getAuthSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="surface w-full max-w-xl rounded-lg p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-ink text-white">
            <BadgeCheck aria-hidden size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-black">Create your QR ID</h1>
            <p className="text-sm font-semibold text-slate-600">
              Start a company digital card profile.
            </p>
          </div>
        </div>
        <RegisterForm />
        <p className="mt-5 text-center text-sm font-semibold text-slate-600">
          Already have an account?{" "}
          <Link
            className="font-black text-mint underline decoration-2 underline-offset-4"
            href="/login"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
