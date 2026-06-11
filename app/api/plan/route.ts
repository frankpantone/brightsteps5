import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { generateNiaPlan } from "@/lib/ai/nia";
import { findMatchingResources } from "@/lib/resourceMatching";
import type { Resource } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  let notes: string | null = null;
  try {
    const body = await request.json();
    notes = typeof body?.notes === "string" ? body.notes.slice(0, 2000) : null;
  } catch {
    // Body is optional.
  }

  const [{ data: profile }, { data: intake }, { data: saved }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("city, state, zip_code")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("intake_forms")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("saved_resources")
        .select("resources (*)")
        .eq("user_id", user.id),
    ]);

  const savedResources = (saved ?? [])
    .map((row) => row.resources as unknown as Resource)
    .filter(Boolean);

  // Pull the best-fitting facilities so the plan can name real places,
  // phone numbers, and the right questions to ask each one.
  const matchedResources = await findMatchingResources(supabase, {
    state: profile?.state,
    zip: profile?.zip_code,
    helpType: intake?.help_type,
    insuranceType: intake?.insurance_type,
    urgency: intake?.urgency,
  });

  let generated;
  try {
    generated = await generateNiaPlan(
      intake,
      {
        city: profile?.city,
        state: profile?.state,
        zip: profile?.zip_code,
      },
      { notes, savedResources, matchedResources }
    );
  } catch (err) {
    console.error("Plan generation failed:", err);
    return NextResponse.json(
      { error: "Plan generation is unavailable right now. Please try again." },
      { status: 502 }
    );
  }

  // Keep one canonical plan: update the latest if it exists, otherwise insert.
  const { data: existing } = await supabase
    .from("recovery_plans")
    .select("id")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const planRow = {
    user_id: user.id,
    title: generated.title,
    summary: generated.summary,
    plan_json: generated.planJson,
  };

  const { data: planId, error } = existing
    ? await supabase
        .from("recovery_plans")
        .update(planRow)
        .eq("id", existing.id)
        .select("id")
        .single()
    : await supabase
        .from("recovery_plans")
        .insert(planRow)
        .select("id")
        .single();

  if (error) {
    console.error("Plan save failed:", error);
    return NextResponse.json(
      { error: "Could not save your plan. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ planId: planId.id, ...generated });
}
