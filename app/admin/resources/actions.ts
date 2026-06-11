"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

// RLS restricts these mutations to admins; this check just gives a clean
// failure instead of a silent no-op for non-admin callers.
async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") throw new Error("Not authorized");

  return supabase;
}

function resourceFromForm(formData: FormData) {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };
  const bool = (name: string) => formData.get(name) === "on";

  const name = text("name");
  const type = text("type");
  if (!name || !type) throw new Error("Name and type are required");

  return {
    name,
    type,
    address: text("address"),
    city: text("city"),
    state: text("state"),
    zip_code: text("zip_code"),
    phone: text("phone"),
    website: text("website"),
    accepts_medicaid: bool("accepts_medicaid"),
    accepts_medicare: bool("accepts_medicare"),
    accepts_private_insurance: bool("accepts_private_insurance"),
    low_cost: bool("low_cost"),
    notes: text("notes"),
  };
}

export async function createResource(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("resources")
    .insert(resourceFromForm(formData));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/resources");
  revalidatePath("/resources");
}

export async function updateResource(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Missing resource id");

  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("resources")
    .update(resourceFromForm(formData))
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/resources");
  revalidatePath("/resources");
}

export async function deleteResource(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await requireAdmin();
  await supabase.from("resources").delete().eq("id", id);
  revalidatePath("/admin/resources");
  revalidatePath("/resources");
}
