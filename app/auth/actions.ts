"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type AuthState = {
  error?: string;
  message?: string;
};

function safeNextPath(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export async function login(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "That email or password didn't match. Please try again." };
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function signup(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("first_name") ?? "").trim();

  if (!email || !password) {
    return { error: "Please enter an email and a password." };
  }
  if (password.length < 8) {
    return { error: "Please choose a password with at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: firstName ? { first_name: firstName } : undefined,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Supabase reports success with an empty identities array when the email
  // already has a confirmed account (to prevent email enumeration). No
  // confirmation email is sent in that case, so be honest about it.
  if (data.user && data.user.identities?.length === 0) {
    return {
      error:
        "An account with this email already exists. Try signing in instead — or use a different email.",
    };
  }

  // If email confirmation is enabled there is no session yet.
  if (!data.session) {
    return {
      message:
        "Almost there — check your email for a confirmation link, then sign in.",
    };
  }

  redirect("/onboarding");
}

export async function signout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
