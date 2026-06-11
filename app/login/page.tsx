import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { login } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage(props: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await props.searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center mb-8">
          <span className="text-2xl font-bold text-forest-700">
            Bright<span className="text-forest-400">Steps</span>
          </span>
        </Link>
        <div className="rounded-3xl bg-white p-8 shadow-soft border border-cream-200">
          <h1 className="text-2xl font-bold text-ink-900 mb-1">
            Welcome back
          </h1>
          <p className="text-ink-500 mb-6">
            We&apos;re glad you&apos;re here. Sign in to pick up where you left
            off.
          </p>
          {error === "confirm" && (
            <p className="mb-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
              That confirmation link didn&apos;t work or has expired. Try
              signing in, or sign up again.
            </p>
          )}
          <AuthForm mode="login" action={login} nextPath={next} />
        </div>
        <p className="mt-6 text-center text-sm text-ink-500">
          In crisis right now? Call{" "}
          <a href="tel:988" className="font-semibold text-forest-600">
            988
          </a>{" "}
          or{" "}
          <a href="tel:911" className="font-semibold text-forest-600">
            911
          </a>{" "}
          — no account needed.
        </p>
      </div>
    </main>
  );
}
