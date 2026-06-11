import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { signup } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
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
            Take your first step
          </h1>
          <p className="text-ink-500 mb-6">
            Creating an account is free, private, and judgment-free. You can
            share as much or as little as you like.
          </p>
          <AuthForm mode="signup" action={signup} />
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
