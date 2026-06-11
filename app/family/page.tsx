import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SafetyBanner from "@/components/SafetyBanner";

export const metadata: Metadata = { title: "For families & loved ones" };

const guidance = [
  {
    emoji: "💛",
    title: "Lead with compassion, not blame",
    body: "Addiction is a health condition, not a moral failing. Phrases like “I'm worried about you and I'm here” open doors that ultimatums close. You can hold boundaries and still lead with love.",
  },
  {
    emoji: "👂",
    title: "Listen more than you fix",
    body: "You don't need the perfect words. Being present, asking gentle questions, and letting them feel heard often matters more than any advice.",
  },
  {
    emoji: "🧩",
    title: "Learn what treatment looks like",
    body: "Detox, inpatient, outpatient, medication-assisted treatment, peer meetings — understanding the options helps you support real next steps instead of vague pressure to “get help.”",
  },
  {
    emoji: "🛟",
    title: "Take care of yourself, too",
    body: "Supporting someone in addiction is heavy. Groups like Al-Anon and Nar-Anon exist for families, and our family support filters can help you find one. Your wellbeing matters.",
  },
  {
    emoji: "🚨",
    title: "Know the emergency signs",
    body: "Unresponsiveness, trouble breathing, seizures, or talk of self-harm are emergencies — call 911 right away. For emotional crisis support, call or text 988 any time.",
  },
  {
    emoji: "🌱",
    title: "Expect setbacks, celebrate steps",
    body: "Recovery is rarely a straight line. A relapse doesn't erase progress, and your steady presence through ups and downs is one of the strongest predictors of long-term recovery.",
  },
];

export default function FamilyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="bg-mist-50 px-4 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold text-ink-900">
              Loving someone through recovery
            </h1>
            <p className="mt-4 text-lg text-ink-500">
              Watching someone you love struggle with alcohol or substance use
              is frightening and exhausting. You can&apos;t do the recovery
              for them — but the way you show up makes a real difference, and
              you don&apos;t have to figure it out alone.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {guidance.map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft"
              >
                <span aria-hidden className="text-3xl">
                  {item.emoji}
                </span>
                <h2 className="mt-3 font-semibold text-ink-900">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-forest-50/60 px-4 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-ink-900">
              Help your loved one build a plan
            </h2>
            <p className="mt-3 text-ink-500">
              Nia can help you understand levels of care, what intake looks
              like, and how to find programs that fit their insurance — so
              when they&apos;re ready, the path is already lit.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/nia"
                className="w-full rounded-xl bg-forest-600 px-7 py-3.5 font-semibold text-white shadow-soft transition hover:bg-forest-700 sm:w-auto"
              >
                Start a plan with Nia
              </Link>
              <Link
                href="/resources"
                className="w-full rounded-xl border border-forest-200 bg-white px-7 py-3.5 font-semibold text-forest-700 shadow-soft transition hover:border-forest-400 sm:w-auto"
              >
                Browse resources
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-12">
          <SafetyBanner />
        </section>
      </main>
      <Footer />
    </>
  );
}
