import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DashboardActionCard from "@/components/DashboardActionCard";
import ResourceCard from "@/components/ResourceCard";
import SafetyBanner from "@/components/SafetyBanner";
import { createClient } from "@/utils/supabase/server";
import type { PlanJson, Resource } from "@/lib/types";

export const metadata: Metadata = { title: "Your dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const [{ data: profile }, { data: plan }, { data: saved }, { data: intake }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("first_name, role")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("recovery_plans")
        .select("id, title, summary, plan_json, updated_at")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("saved_resources")
        .select("resource_id, resources (*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("intake_forms")
        .select("id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle(),
    ]);

  const planJson = plan?.plan_json as PlanJson | null;
  const allItems = planJson?.sections.flatMap((s) => s.items) ?? [];
  const doneCount = allItems.filter((i) => i.done).length;
  const nextStep =
    planJson?.immediate_next_step ||
    allItems.find((i) => !i.done)?.text ||
    null;

  const savedResources = (saved ?? [])
    .map((row) => row.resources as unknown as Resource)
    .filter(Boolean);

  return (
    <>
      <Navbar />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-5xl space-y-10">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">
              Welcome back{profile?.first_name ? `, ${profile.first_name}` : ""}{" "}
              🌤️
            </h1>
            <p className="mt-2 text-lg text-ink-500">
              However today is going, showing up here is a step. We&apos;re
              glad you did.
            </p>
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                className="mt-2 inline-block text-sm font-semibold text-mist-600 hover:underline"
              >
                Open admin dashboard →
              </Link>
            )}
          </div>

          {/* Plan status */}
          <section className="rounded-3xl border border-forest-100 bg-gradient-to-br from-forest-50 to-cream-50 p-6 sm:p-8 shadow-soft">
            {plan && planJson ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-forest-500">
                    Recovery plan
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink-900">
                    {plan.title ?? "My Recovery Plan"}
                  </h2>
                  <p className="mt-1 text-ink-700">
                    {allItems.length > 0
                      ? `${doneCount} of ${allItems.length} steps complete.`
                      : "Your plan is ready to fill in."}
                    {nextStep && (
                      <>
                        {" "}
                        <span className="font-medium">Next:</span> {nextStep}
                      </>
                    )}
                  </p>
                </div>
                <Link
                  href="/plan"
                  className="shrink-0 rounded-xl bg-forest-600 px-6 py-3 text-center font-semibold text-white shadow-soft transition hover:bg-forest-700"
                >
                  View my plan
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-forest-500">
                    Recovery plan
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink-900">
                    Let&apos;s build your first plan
                  </h2>
                  <p className="mt-1 text-ink-700">
                    {intake
                      ? "Nia has your answers and can draft a step-by-step plan in moments."
                      : "Answer a few optional questions and Nia will draft a step-by-step plan."}
                  </p>
                </div>
                <Link
                  href={intake ? "/nia" : "/onboarding"}
                  className="shrink-0 rounded-xl bg-forest-600 px-6 py-3 text-center font-semibold text-white shadow-soft transition hover:bg-forest-700"
                >
                  {intake ? "Build with Nia" : "Get started"}
                </Link>
              </div>
            )}
          </section>

          {/* Quick actions */}
          <section>
            <h2 className="mb-4 text-xl font-bold text-ink-900">
              What would help right now?
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <DashboardActionCard
                href="/kai"
                emoji="🌿"
                title="Talk to Kai"
                description="A listening ear for cravings, anxiety, or a hard moment."
              />
              <DashboardActionCard
                href="/nia"
                emoji="🧭"
                title="Ask Nia for resources"
                description="Navigate treatment options, insurance, and logistics."
              />
              <DashboardActionCard
                href="/plan"
                emoji="🗺️"
                title="View recovery plan"
                description="See and check off your next steps."
              />
              <DashboardActionCard
                href="/resources?type=meeting"
                emoji="🫂"
                title="Find nearby meetings"
                description="Peer support groups near you, most are free."
              />
              <DashboardActionCard
                href="/resources?type=crisis"
                emoji="🆘"
                title="Emergency help"
                description="Crisis centers, plus 988 and 911 — available 24/7."
                urgent
              />
              <DashboardActionCard
                href="/onboarding"
                emoji="✏️"
                title="Update my answers"
                description="Life changes — keep your details current."
              />
            </div>
          </section>

          {/* Saved resources */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink-900">
                Saved resources
              </h2>
              <Link
                href="/resources"
                className="text-sm font-semibold text-forest-600 hover:underline"
              >
                Browse all →
              </Link>
            </div>
            {savedResources.length === 0 ? (
              <p className="rounded-2xl border border-cream-200 bg-white px-5 py-4 text-sm text-ink-500 shadow-soft">
                Nothing saved yet. When you find a program or meeting that
                feels right, save it here so it&apos;s easy to come back to.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {savedResources.slice(0, 4).map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    isSaved
                    signedIn
                  />
                ))}
              </div>
            )}
          </section>

          {/* Upcoming appointments placeholder */}
          <section>
            <h2 className="mb-4 text-xl font-bold text-ink-900">
              Upcoming intake appointments
            </h2>
            <p className="rounded-2xl border border-cream-200 bg-white px-5 py-4 text-sm text-ink-500 shadow-soft">
              Coming soon: Nia will help schedule intake calls and
              appointments, and they&apos;ll show up here.
            </p>
          </section>

          <SafetyBanner />
        </div>
      </main>
      <Footer />
    </>
  );
}
