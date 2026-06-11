import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { detectCrisisLanguage, CRISIS_RESPONSE } from "@/lib/ai/crisis";
import { generateKaiResponse, type AgentMessage } from "@/lib/ai/kai";
import { generateNiaResponse } from "@/lib/ai/nia";
import { findMatchingResources } from "@/lib/resourceMatching";
import type { Resource } from "@/lib/types";

const HISTORY_LIMIT = 20;
const MAX_MESSAGE_LENGTH = 4000;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  let body: { agent?: string; sessionId?: string; message?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const agent = body.agent === "nia" ? "nia" : "kai";
  const message = (body.message ?? "").trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!message) {
    return NextResponse.json({ error: "Message is empty" }, { status: 400 });
  }

  // Find or create the chat session. RLS guarantees users only touch their own.
  let sessionId = body.sessionId ?? null;
  if (sessionId) {
    const { data: session } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("agent", agent)
      .maybeSingle();
    if (!session) sessionId = null;
  }
  if (!sessionId) {
    const { data: created, error } = await supabase
      .from("chat_sessions")
      .insert({ user_id: user.id, agent })
      .select("id")
      .single();
    if (error || !created) {
      return NextResponse.json(
        { error: "Could not start a chat session" },
        { status: 500 }
      );
    }
    sessionId = created.id;
  }

  await supabase
    .from("chat_messages")
    .insert({ session_id: sessionId, role: "user", content: message });

  // Crisis short-circuit: never send crisis messages to the model. Flag the
  // conversation and respond with emergency guidance immediately.
  const crisis = detectCrisisLanguage(message);
  if (crisis.isCrisis) {
    await supabase.from("safety_flags").insert({
      user_id: user.id,
      session_id: sessionId,
      flag_type: crisis.flagType,
      message,
      severity: crisis.severity,
    });
    await supabase.from("chat_messages").insert({
      session_id: sessionId,
      role: "assistant",
      content: CRISIS_RESPONSE,
    });
    return NextResponse.json({
      sessionId,
      reply: CRISIS_RESPONSE,
      crisis: true,
    });
  }

  // Gather user context for the agent. Nia gets the full intake picture plus
  // matching facilities from the database; Kai only needs the light touch.
  const [{ data: profile }, { data: intake }, { data: history }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("first_name, city, state, zip_code")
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
        .from("chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(HISTORY_LIMIT),
    ]);

  const messages = ((history ?? []) as AgentMessage[])
    .filter((m) => m.role === "user" || m.role === "assistant")
    .reverse();

  let reply: string;
  try {
    if (agent === "kai") {
      reply = await generateKaiResponse(messages, {
        firstName: profile?.first_name,
        helpType: intake?.help_type,
        urgency: intake?.urgency,
      });
    } else {
      const [matchedResources, { data: saved }] = await Promise.all([
        findMatchingResources(supabase, {
          state: profile?.state,
          zip: profile?.zip_code,
          helpType: intake?.help_type,
          insuranceType: intake?.insurance_type,
          urgency: intake?.urgency,
        }),
        supabase
          .from("saved_resources")
          .select("resources (*)")
          .eq("user_id", user.id),
      ]);

      reply = await generateNiaResponse(messages, {
        firstName: profile?.first_name,
        helpType: intake?.help_type,
        substanceType: intake?.substance_type,
        urgency: intake?.urgency,
        insuranceType: intake?.insurance_type,
        transportationNeed: intake?.transportation_need,
        city: profile?.city,
        state: profile?.state,
        zip: profile?.zip_code,
        matchedResources,
        savedResources: (saved ?? [])
          .map((row) => row.resources as unknown as Resource)
          .filter(Boolean),
      });
    }
  } catch (err) {
    console.error("AI generation failed:", err);
    return NextResponse.json(
      {
        error:
          "I'm having trouble responding right now. If you need support immediately, please call 988 or 911.",
      },
      { status: 502 }
    );
  }

  await supabase.from("chat_messages").insert({
    session_id: sessionId,
    role: "assistant",
    content: reply,
  });

  return NextResponse.json({ sessionId, reply, crisis: false });
}
