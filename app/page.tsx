import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import AgentCard from "@/components/AgentCard";
import SafetyBanner from "@/components/SafetyBanner";

const steps = [
  {
    emoji: "💬",
    title: "Start a conversation",
    description:
      "Talk with Kai about what you're feeling, or answer a few gentle questions so we understand what you need.",
  },
  {
    emoji: "🧭",
    title: "Explore your options",
    description:
      "Nia helps you understand levels of care and find detox, rehab, outpatient programs, and meetings near you.",
  },
  {
    emoji: "🗺️",
    title: "Get a clear plan",
    description:
      "A simple, step-by-step recovery plan — what to do today, this week, and how to keep going.",
  },
  {
    emoji: "🤝",
    title: "Take it one step at a time",
    description:
      "Save resources, check off steps, and come back whenever you need support. Progress, not perfection.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />

        {/* How BrightSteps works */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-3xl font-bold text-ink-900">
            How BrightSteps works
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-ink-500">
            No waiting rooms, no judgment. Just a calm path forward.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft"
              >
                <span aria-hidden className="text-3xl">
                  {step.emoji}
                </span>
                <h3 className="mt-3 font-semibold text-ink-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Meet Kai and Nia */}
        <section className="bg-forest-50/60 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold text-ink-900">
              Meet Kai and Nia
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-ink-500">
              Two companions, here for different parts of your journey —
              available any hour, on your terms.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <AgentCard
                name="Kai"
                role="Emotional support"
                emoji="🌿"
                accent="forest"
                description="A grounding presence when cravings, anxiety, shame, or fear show up. Kai listens without judgment and helps you find your footing — day or night."
                href="/kai"
                cta="Talk to Kai"
              />
              <AgentCard
                name="Nia"
                role="Resource planning"
                emoji="🧭"
                accent="mist"
                description="Your treatment navigator. Nia helps you understand care options, find programs that fit your insurance and location, and build a realistic plan."
                href="/nia"
                cta="Plan with Nia"
              />
            </div>
            <p className="mx-auto mt-6 max-w-xl text-center text-sm text-ink-500">
              Kai and Nia are supportive AI companions — not a replacement for
              professional care or emergency services.
            </p>
          </div>
        </section>

        {/* Find help near you */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold text-ink-900">
                Find help near you
              </h2>
              <p className="mt-3 text-ink-500">
                Search detox centers, inpatient and outpatient programs,
                medication-assisted treatment, support meetings, and crisis
                centers. Filter by insurance — including Medicaid and
                low-cost or free options.
              </p>
              <Link
                href="/resources"
                className="mt-6 inline-block rounded-xl bg-forest-600 px-6 py-3 font-semibold text-white shadow-soft transition hover:bg-forest-700"
              >
                Search resources
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["🏥", "Detox & inpatient"],
                ["🏢", "Outpatient & MAT"],
                ["🫂", "Support meetings"],
                ["🆘", "Crisis centers"],
              ].map(([emoji, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-cream-200 bg-white p-5 text-center shadow-soft"
                >
                  <span aria-hidden className="text-3xl">
                    {emoji}
                  </span>
                  <p className="mt-2 text-sm font-medium text-ink-700">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* For families */}
        <section className="bg-mist-50 py-16">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold text-ink-900">
              Worried about someone you love?
            </h2>
            <p className="mt-3 text-ink-500">
              Supporting a family member or friend through addiction is hard,
              and you deserve support too. Learn how to help without losing
              yourself — and build a plan together.
            </p>
            <Link
              href="/family"
              className="mt-6 inline-block rounded-xl bg-mist-500 px-6 py-3 font-semibold text-white shadow-soft transition hover:bg-mist-600"
            >
              Support for families
            </Link>
          </div>
        </section>

        {/* Safety + donation */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <SafetyBanner />
          <div className="mt-10 rounded-3xl border border-cream-200 bg-gradient-to-r from-forest-50 to-cream-100 p-8 text-center sm:p-12">
            <h2 className="text-2xl font-bold text-ink-900">
              Help keep BrightSteps free
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-ink-500">
              We&apos;re building toward a nonprofit future where no one is
              turned away from support. Donations are coming soon.
            </p>
            <button
              disabled
              className="mt-6 cursor-not-allowed rounded-xl bg-sand-300 px-6 py-3 font-semibold text-ink-700 opacity-70"
              title="Donations coming soon"
            >
              Donate (coming soon)
            </button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
