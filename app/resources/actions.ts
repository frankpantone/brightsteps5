"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { PlanJson } from "@/lib/types";

export async function toggleSaveResource(formData: FormData) {
  const resourceId = String(formData.get("resource_id") ?? "");
  if (!resourceId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: existing } = await supabase
    .from("saved_resources")
    .select("id")
    .eq("user_id", user.id)
    .eq("resource_id", resourceId)
    .maybeSingle();

  if (existing) {
    await supabase.from("saved_resources").delete().eq("id", existing.id);
  } else {
    await supabase
      .from("saved_resources")
      .insert({ user_id: user.id, resource_id: resourceId });
  }

  revalidatePath("/resources");
  revalidatePath("/dashboard");
}

const EMPTY_PLAN: PlanJson = {
  sections: [
    { id: "today", title: "Today", items: [] },
    { id: "next_24_hours", title: "Next 24 hours", items: [] },
    { id: "this_week", title: "This week", items: [] },
    { id: "ongoing_support", title: "Ongoing support", items: [] },
  ],
  immediate_next_step: "",
  treatment_options: [],
  what_to_prepare: [],
  transportation_plan: "",
  timeline: "",
  questions_to_ask: [],
};

export async function addResourceToPlan(formData: FormData) {
  const resourceId = String(formData.get("resource_id") ?? "");
  if (!resourceId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: resource } = await supabase
    .from("resources")
    .select("name, phone, type")
    .eq("id", resourceId)
    .maybeSingle();
  if (!resource) return;

  const { data: plan } = await supabase
    .from("recovery_plans")
    .select("id, plan_json")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const planJson: PlanJson = (plan?.plan_json as PlanJson) ?? structuredClone(EMPTY_PLAN);

  const itemText = resource.phone
    ? `Reach out to ${resource.name} (${resource.phone})`
    : `Reach out to ${resource.name}`;

  const section =
    planJson.sections.find((s) => s.id === "this_week") ??
    planJson.sections[0];
  if (!section) return;

  if (!section.items.some((item) => item.text === itemText)) {
    section.items.push({ id: randomUUID(), text: itemText, done: false });
  }

  if (plan) {
    await supabase
      .from("recovery_plans")
      .update({ plan_json: planJson })
      .eq("id", plan.id);
  } else {
    await supabase.from("recovery_plans").insert({
      user_id: user.id,
      title: "My Recovery Plan",
      summary: "A plan you started from saved resources.",
      plan_json: planJson,
    });
  }

  revalidatePath("/plan");
  revalidatePath("/dashboard");
}
