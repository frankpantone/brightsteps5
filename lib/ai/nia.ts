import { randomUUID } from "crypto";
import { getOpenAI, OPENAI_MODEL } from "./openai";
import { NIA_SYSTEM_PROMPT } from "./prompts";
import { describeResourceForPrompt } from "@/lib/resourceMatching";
import { intakeLabel } from "@/lib/intakeOptions";
import type { IntakeForm, PlanJson, Resource } from "@/lib/types";
import type { AgentMessage } from "./kai";

export type NiaContext = {
  firstName?: string | null;
  helpType?: string | null;
  substanceType?: string | null;
  urgency?: string | null;
  insuranceType?: string | null;
  transportationNeed?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  matchedResources?: Resource[];
  savedResources?: Resource[];
};

function buildNiaSystemPrompt(context: NiaContext): string {
  const known = [
    context.firstName && `Name: ${context.firstName}`,
    context.helpType &&
      `Looking for: ${intakeLabel("help_type", context.helpType)}`,
    context.substanceType &&
      `Substance concern: ${intakeLabel("substance_type", context.substanceType)}`,
    context.urgency && `Urgency: ${intakeLabel("urgency", context.urgency)}`,
    context.insuranceType &&
      `Insurance: ${intakeLabel("insurance_type", context.insuranceType)}`,
    context.transportationNeed &&
      `Transportation: ${intakeLabel("transportation_need", context.transportationNeed)}`,
    (context.city || context.state || context.zip) &&
      `Location: ${[context.city, context.state, context.zip].filter(Boolean).join(", ")}`,
  ].filter(Boolean);

  const sections = [NIA_SYSTEM_PROMPT];

  sections.push(
    known.length > 0
      ? `What BrightSteps already knows about this user (do NOT re-ask any of this):\n${known.join("\n")}`
      : "This user has not filled out intake yet. You may gently ask for the essentials (location, type of help, insurance) — one question at a time — but if they'd rather not answer, work with what you have."
  );

  if (context.matchedResources?.length) {
    sections.push(
      `Vetted facilities from the BrightSteps database that match this user (recommend from this list, with phone numbers):\n${context.matchedResources
        .map((r, i) => `${i + 1}. ${describeResourceForPrompt(r)}`)
        .join("\n")}`
    );
  }

  if (context.savedResources?.length) {
    sections.push(
      `Facilities the user has already saved (they're interested in these):\n${context.savedResources
        .map((r) => `- ${describeResourceForPrompt(r)}`)
        .join("\n")}`
    );
  }

  return sections.join("\n\n");
}

export async function generateNiaResponse(
  messages: AgentMessage[],
  context: NiaContext = {}
): Promise<string> {
  const completion = await getOpenAI().chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: buildNiaSystemPrompt(context) },
      ...messages,
    ],
    temperature: 0.5,
    max_tokens: 700,
  });

  return (
    completion.choices[0]?.message?.content?.trim() ??
    "Let's take this one step at a time. What would be most helpful to figure out first?"
  );
}

const PLAN_SCHEMA_INSTRUCTIONS = `Respond ONLY with a JSON object matching this shape (no markdown fences):
{
  "title": "short, hopeful plan title",
  "summary": "2-3 sentence compassionate overview of the plan",
  "immediate_next_step": "the single most important next action — name the specific facility and phone number when one fits",
  "treatment_options": ["2-4 specific facilities from the vetted list, each as: Name (phone) — one line on why it fits"],
  "what_to_prepare": ["documents/items to gather for intake, 3-5 items (photo ID, insurance card, medication list, etc.)"],
  "transportation_plan": "practical transportation guidance based on their needs and the recommended facilities' locations",
  "timeline": "a realistic suggested timeline in plain language",
  "questions_to_ask": ["4-5 questions to ask when calling a facility: bed/slot availability, insurance verification, intake timing, what to bring, costs"],
  "checklist": {
    "today": ["1-3 small, doable actions — when a call is the next step, include the facility name and phone number in the item"],
    "next_24_hours": ["1-3 actions"],
    "this_week": ["2-4 actions"],
    "ongoing_support": ["2-4 recurring supports — include a specific meeting or support resource from the list when one fits"]
  }
}
Keep every item short, concrete, and gentle. Only name facilities that appear in the vetted list provided. Never guarantee availability — phrase as "ask about availability". Include a reminder to call 911/988 if anything becomes an emergency in the ongoing_support list.`;

type GeneratedPlan = {
  title: string;
  summary: string;
  immediate_next_step: string;
  treatment_options: string[];
  what_to_prepare: string[];
  transportation_plan: string;
  timeline: string;
  questions_to_ask: string[];
  checklist: {
    today: string[];
    next_24_hours: string[];
    this_week: string[];
    ongoing_support: string[];
  };
};

export async function generateNiaPlan(
  intakeForm: Partial<IntakeForm> | null,
  location: { city?: string | null; state?: string | null; zip?: string | null },
  preferences: {
    notes?: string | null;
    savedResources?: Resource[];
    matchedResources?: Resource[];
  } = {}
): Promise<{ title: string; summary: string; planJson: PlanJson }> {
  const facts = [
    intakeForm?.help_type &&
      `Type of help wanted: ${intakeLabel("help_type", intakeForm.help_type)}`,
    intakeForm?.substance_type &&
      `Substance concern: ${intakeLabel("substance_type", intakeForm.substance_type)}`,
    intakeForm?.urgency &&
      `Urgency: ${intakeLabel("urgency", intakeForm.urgency)}`,
    intakeForm?.insurance_type &&
      `Insurance: ${intakeLabel("insurance_type", intakeForm.insurance_type)}`,
    intakeForm?.transportation_need &&
      `Transportation: ${intakeLabel("transportation_need", intakeForm.transportation_need)}`,
    location.city && `City: ${location.city}`,
    location.state && `State: ${location.state}`,
    location.zip && `ZIP: ${location.zip}`,
    preferences.notes && `Additional notes: ${preferences.notes}`,
  ].filter(Boolean);

  const matched = (preferences.matchedResources ?? [])
    .map((r, i) => `${i + 1}. ${describeResourceForPrompt(r)}`)
    .join("\n");
  const saved = (preferences.savedResources ?? [])
    .map((r) => `- ${describeResourceForPrompt(r)}`)
    .join("\n");

  const userPrompt = [
    "Build a step-by-step recovery plan for this person.",
    facts.length > 0
      ? `What we know:\n${facts.join("\n")}`
      : "We know very little about them yet — keep the plan general and gentle.",
    matched &&
      `Vetted facilities from the BrightSteps database that match their needs (use these by name with phone numbers):\n${matched}`,
    saved &&
      `Facilities they have already saved (prioritize these — they chose them):\n${saved}`,
    PLAN_SCHEMA_INSTRUCTIONS,
  ]
    .filter(Boolean)
    .join("\n\n");

  const completion = await getOpenAI().chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: "system", content: NIA_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.4,
    max_tokens: 1200,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const generated = JSON.parse(raw) as GeneratedPlan;

  const toSection = (id: string, title: string, items: string[] = []) => ({
    id,
    title,
    items: items.map((text) => ({ id: randomUUID(), text, done: false })),
  });

  const planJson: PlanJson = {
    sections: [
      toSection("today", "Today", generated.checklist?.today),
      toSection(
        "next_24_hours",
        "Next 24 hours",
        generated.checklist?.next_24_hours
      ),
      toSection("this_week", "This week", generated.checklist?.this_week),
      toSection(
        "ongoing_support",
        "Ongoing support",
        generated.checklist?.ongoing_support
      ),
    ],
    immediate_next_step: generated.immediate_next_step ?? "",
    treatment_options: generated.treatment_options ?? [],
    what_to_prepare: generated.what_to_prepare ?? [],
    transportation_plan: generated.transportation_plan ?? "",
    timeline: generated.timeline ?? "",
    questions_to_ask: generated.questions_to_ask ?? [],
  };

  return {
    title: generated.title ?? "My Recovery Plan",
    summary: generated.summary ?? "",
    planJson,
  };
}
