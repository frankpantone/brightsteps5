import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import ChatInterface from "@/components/ChatInterface";
import SafetyBanner from "@/components/SafetyBanner";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Talk to Kai" };

export default async function KaiPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/kai");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user.id)
    .maybeSingle();

  const name = profile?.first_name;

  return (
    <>
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-ink-900">
            🌿 Kai — here to listen
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Kai is not a replacement for professional care or emergency
            services. In crisis, call <a href="tel:988" className="font-semibold text-forest-600">988</a> or{" "}
            <a href="tel:911" className="font-semibold text-forest-600">911</a>.
          </p>
        </div>
        <div className="flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-3xl border border-cream-200 bg-cream-100/60 shadow-soft">
          <ChatInterface
            agent="kai"
            agentName="Kai"
            accent="forest"
            intro={
              name
                ? `Hi ${name}, I'm Kai. I'm really glad you're here. There's no pressure and no judgment in this space — whatever you're carrying right now, you can set it down for a moment. What's on your mind?`
                : "Hi, I'm Kai. I'm really glad you're here. There's no pressure and no judgment in this space — whatever you're carrying right now, you can set it down for a moment. What's on your mind?"
            }
            placeholder="Whatever you're feeling is okay to share…"
          />
        </div>
        <div className="mt-4">
          <SafetyBanner />
        </div>
      </main>
    </>
  );
}
