import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import IntakeForm from "@/components/IntakeForm";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: "Tell us a little about you" };

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/onboarding");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <>
      <Navbar />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <div className="mb-10 animate-fade-up">
            <h1 className="text-3xl font-bold text-ink-900">
              Let&apos;s find the right support for you
            </h1>
            <p className="mt-2 text-lg text-ink-500">
              A few gentle questions so Kai and Nia can help. Everything is
              optional and private — share only what feels comfortable.
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-soft border border-cream-200">
            <IntakeForm defaultFirstName={profile?.first_name} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
