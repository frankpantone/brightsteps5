"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import type { PlanJson } from "@/lib/types";

async function loadPlan(planId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // RLS already scopes to the owner; the user_id filter is belt-and-braces.
  const { data: plan } = await supabase
    .from("recovery_plans")
    .select("id, plan_json")
    .eq("id", planId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!plan?.plan_json) return null;
  return { supabase, plan: plan as { id: string; plan_json: PlanJson } };
}

async function savePlan(
  supabase: Awaited<ReturnType<typeof createClient>>,
  planId: string,
  planJson: PlanJson
) {
  await supabase
    .from("recovery_plans")
    .update({ plan_json: planJson })
    .eq("id", planId);
  revalidatePath("/plan");
  revalidatePath("/dashboard");
}

export async function togglePlanItem(
  planId: string,
  itemId: string,
  done: boolean
) {
  const loaded = await loadPlan(planId);
  if (!loaded) return;

  const planJson = loaded.plan.plan_json;
  for (const section of planJson.sections) {
    const item = section.items.find((i) => i.id === itemId);
    if (item) item.done = done;
  }
  await savePlan(loaded.supabase, planId, planJson);
}

export async function addPlanItem(
  planId: string,
  sectionId: string,
  text: string
) {
  const trimmed = text.trim().slice(0, 300);
  if (!trimmed) return;

  const loaded = await loadPlan(planId);
  if (!loaded) return;

  const planJson = loaded.plan.plan_json;
  const section = planJson.sections.find((s) => s.id === sectionId);
  if (!section) return;

  section.items.push({ id: randomUUID(), text: trimmed, done: false });
  await savePlan(loaded.supabase, planId, planJson);
}

export async function deletePlan(planId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("recovery_plans")
    .delete()
    .eq("id", planId)
    .eq("user_id", user.id);

  revalidatePath("/plan");
  revalidatePath("/dashboard");
  revalidatePath("/nia");
}

export async function removePlanItem(planId: string, itemId: string) {
  const loaded = await loadPlan(planId);
  if (!loaded) return;

  const planJson = loaded.plan.plan_json;
  for (const section of planJson.sections) {
    section.items = section.items.filter((i) => i.id !== itemId);
  }
  await savePlan(loaded.supabase, planId, planJson);
}
