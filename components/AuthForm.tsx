"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/auth/actions";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  nextPath?: string;
};

export default function AuthForm({ mode, action, nextPath }: Props) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    {}
  );

  const isLogin = mode === "login";

  return (
    <form action={formAction} className="space-y-5">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      {!isLogin && (
        <div>
          <label
            htmlFor="first_name"
            className="block text-sm font-medium text-ink-700 mb-1.5"
          >
            First name or nickname{" "}
            <span className="text-ink-500 font-normal">(optional)</span>
          </label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            autoComplete="given-name"
            className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-forest-400"
            placeholder="What should we call you?"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-ink-700 mb-1.5"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-forest-400"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-ink-700 mb-1.5"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={isLogin ? undefined : 8}
          autoComplete={isLogin ? "current-password" : "new-password"}
          className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-forest-400"
          placeholder={isLogin ? "Your password" : "At least 8 characters"}
        />
      </div>

      {state.error && (
        <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="rounded-xl bg-forest-50 border border-forest-100 px-4 py-3 text-sm text-forest-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-forest-600 px-4 py-3 font-semibold text-white shadow-soft transition hover:bg-forest-700 disabled:opacity-60"
      >
        {pending
          ? "One moment…"
          : isLogin
            ? "Sign in"
            : "Create my account"}
      </button>

      <p className="text-center text-sm text-ink-500">
        {isLogin ? (
          <>
            New to BrightSteps?{" "}
            <Link
              href="/signup"
              className="font-medium text-forest-600 hover:underline"
            >
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-forest-600 hover:underline"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
