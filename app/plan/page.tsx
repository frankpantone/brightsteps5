import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecoveryPlanCard from "@/components/RecoveryPlanCard";
import PlanChecklist from "@/components/PlanChecklist";
import EmptyState from "@/components/EmptyState";
import PlanGeneratorButton from "@/components/PlanGeneratorButton";
import DeletePlanButton from "@/components/DeletePlanButton";
import { createClient } from "@/utils/supabase/server";
import type { PlanJson } from "@/lib/types";

export const metadata: Metadata = { title: "My recovery plan" };

export default async function PlanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/plan");

  const { data: plan } = await supabase
    .from("recovery_plans")
    .select("id, title, summary, plan_json, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <>
      <Navbar />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-3xl">
          {!plan?.plan_json ? (
            <>
              <h1 className="mb-8 text-3xl font-bold text-ink-900">
                My recovery plan
              </h1>
              <EmptyState
                emoji="🗺️"
                title="No plan yet — and that's okay"
                description="Nia can build you a gentle, step-by-step plan based on what you've shared. It only takes a moment, and you can edit everything."
                ctaHref="/nia"
                ctaLabel="Talk it through with Nia first"
              />
              <div className="mt-6 flex justify-center">
                <PlanGeneratorButton hasPlan={false} />
              </div>
            </>
          ) : (
            <div className="space-y-8">
              <RecoveryPlanCard
                title={plan.title}
                summary={plan.summary}
                planJson={plan.plan_json as PlanJson}
              />
              <div>
                <h2 className="mb-4 text-xl font-bold text-ink-900">
                  Your checklist
                </h2>
                <PlanChecklist
                  planId={plan.id}
                  sections={(plan.plan_json as PlanJson).sections}
                />
              </div>
              <p className="text-sm text-ink-500">
                Small steps count. You can check things off, remove them, or
                add your own — this plan belongs to you.
              </p>

              <div className="flex flex-wrap items-center gap-3 border-t border-cream-200 pt-6">
                <PlanGeneratorButton hasPlan />
                <DeletePlanButton planId={plan.id} />
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
