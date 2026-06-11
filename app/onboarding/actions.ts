"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export type IntakeState = {
  error?: string;
};

const field = (formData: FormData, name: string): string | null => {
  const value = formData.get(name);
  return typeof value === "string" && value.trim() ? value.trim() : null;
};

export async function submitIntake(
  _prev: IntakeState,
  formData: FormData
): Promise<IntakeState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  const profileUpdate = {
    first_name: field(formData, "first_name"),
    zip_code: field(formData, "zip_code"),
    city: field(formData, "city"),
    state: field(formData, "state"),
  };

  // Only overwrite profile fields the user actually filled in.
  const changedProfileFields = Object.fromEntries(
    Object.entries(profileUpdate).filter(([, v]) => v !== null)
  );

  if (Object.keys(changedProfileFields).length > 0) {
    const { error } = await supabase
      .from("profiles")
      .update(changedProfileFields)
      .eq("id", user.id);
    if (error) {
      return { error: "We couldn't save your details. Please try again." };
    }
  }

  const { error } = await supabase.from("intake_forms").insert({
    user_id: user.id,
    help_type: field(formData, "help_type"),
    substance_type: field(formData, "substance_type"),
    urgency: field(formData, "urgency"),
    insurance_type: field(formData, "insurance_type"),
    transportation_need: field(formData, "transportation_need"),
    notes: field(formData, "notes"),
  });

  if (error) {
    return { error: "We couldn't save your answers. Please try again." };
  }

  redirect("/dashboard");
}
