import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { getAuthSession } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getAuthSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="surface w-full max-w-md rounded-lg p-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-ink text-white">
            <BadgeCheck aria-hidden size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-black">your_company_name QR ID</h1>
            <p className="text-sm font-semibold text-slate-600">
              Digital card workspace
            </p>
          </div>
        </div>
        <LoginForm />
        <p className="mt-5 text-center text-sm font-semibold text-slate-600">
          Need an account?{" "}
          <Link
            className="font-black text-mint underline decoration-2 underline-offset-4"
            href="/register"
          >
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
