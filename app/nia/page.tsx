import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import ChatInterface from "@/components/ChatInterface";
import PlanGeneratorButton from "@/components/PlanGeneratorButton";
import { createClient } from "@/utils/supabase/server";
import { intakeLabel } from "@/lib/intakeOptions";

export const metadata: Metadata = { title: "Plan with Nia" };

export default async function NiaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/nia");

  const [{ data: profile }, { data: intake }, { data: plan }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("first_name, city, state, zip_code")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("intake_forms")
        .select("help_type, substance_type, urgency, insurance_type, transportation_need")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("recovery_plans")
        .select("id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle(),
    ]);

  const name = profile?.first_name;
  const knowns = intake
    ? [
        ["Looking for", intakeLabel("help_type", intake.help_type)],
        ["Urgency", intakeLabel("urgency", intake.urgency)],
        ["Insurance", intakeLabel("insurance_type", intake.insurance_type)],
        [
          "Transportation",
          intakeLabel("transportation_need", intake.transportation_need),
        ],
        [
          "Location",
          [profile?.city, profile?.state].filter(Boolean).join(", ") ||
            profile?.zip_code ||
            "—",
        ],
      ]
    : [];

  return (
    <>
      <Navbar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row">
        <div className="flex flex-1 flex-col">
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-ink-900">
              🧭 Nia — your treatment navigator
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Ask about care options, costs, what intake is like, or anything
              logistics. Nia doesn&apos;t diagnose and can&apos;t guarantee
              availability.
            </p>
          </div>
          <div className="flex min-h-[55vh] flex-1 flex-col overflow-hidden rounded-3xl border border-cream-200 bg-cream-100/60 shadow-soft">
            <ChatInterface
              agent="nia"
              agentName="Nia"
              accent="mist"
              intro={
                name
                  ? `Hi ${name}, I'm Nia. I help with the practical side of recovery: finding the right level of care, understanding insurance, preparing for intake, and planning logistics. What would be most helpful to figure out first?`
                  : "Hi, I'm Nia. I help with the practical side of recovery: finding the right level of care, understanding insurance, preparing for intake, and planning logistics. What would be most helpful to figure out first?"
              }
              placeholder="Ask Nia about treatment, insurance, logistics…"
            />
          </div>
        </div>

        <aside className="w-full space-y-4 lg:w-80">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
            <h2 className="font-bold text-ink-900">Your recovery plan</h2>
            <p className="mt-1.5 text-sm text-ink-500">
              Nia will use your answers{intake ? "" : " (none yet)"} and saved
              resources to build a step-by-step plan you can edit.
            </p>
            <div className="mt-4">
              <PlanGeneratorButton hasPlan={Boolean(plan)} />
            </div>
            {plan && (
              <Link
                href="/plan"
                className="mt-3 inline-block text-sm font-semibold text-mist-600 hover:underline"
              >
                View current plan →
              </Link>
            )}
          </div>

          {knowns.length > 0 && (
            <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
              <h2 className="font-bold text-ink-900">What Nia knows</h2>
              <dl className="mt-3 space-y-2 text-sm">
                {knowns.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-ink-500">{label}</dt>
                    <dd className="text-right font-medium text-ink-700">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/onboarding"
                className="mt-3 inline-block text-sm font-semibold text-forest-600 hover:underline"
              >
                Update answers →
              </Link>
            </div>
          )}

          {!intake && (
            <div className="rounded-3xl border border-mist-200 bg-mist-50 p-6">
              <p className="text-sm text-ink-700">
                Answer a few optional questions so Nia can tailor your plan.
              </p>
              <Link
                href="/onboarding"
                className="mt-3 inline-block rounded-xl bg-mist-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-mist-600"
              >
                Quick questions
              </Link>
            </div>
          )}
        </aside>
      </main>
    </>
  );
}
