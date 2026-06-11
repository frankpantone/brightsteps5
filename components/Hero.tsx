import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-forest-50 via-cream-50 to-cream-50"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28 text-center">
        <p className="animate-fade-up text-sm font-semibold uppercase tracking-widest text-forest-500">
          You are not alone
        </p>
        <h1 className="mx-auto mt-4 max-w-3xl animate-fade-up text-4xl font-bold leading-tight text-ink-900 sm:text-5xl [animation-delay:100ms]">
          Take the first step toward recovery today.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg text-ink-500 [animation-delay:200ms]">
          Whether you need someone to talk to, help finding treatment, or a
          clear plan for what comes next — BrightSteps walks beside you, at
          your pace, without judgment.
        </p>
        <div className="mt-9 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row [animation-delay:300ms]">
          <Link
            href="/kai"
            className="w-full rounded-xl bg-forest-600 px-7 py-3.5 font-semibold text-white shadow-soft transition hover:bg-forest-700 sm:w-auto"
          >
            Talk to Kai
          </Link>
          <Link
            href="/resources"
            className="w-full rounded-xl border border-forest-200 bg-white px-7 py-3.5 font-semibold text-forest-700 shadow-soft transition hover:border-forest-400 sm:w-auto"
          >
            Find Treatment Resources
          </Link>
          <Link
            href="/nia"
            className="w-full rounded-xl border border-mist-200 bg-white px-7 py-3.5 font-semibold text-mist-600 shadow-soft transition hover:border-mist-400 sm:w-auto"
          >
            Build My Recovery Plan
          </Link>
        </div>
      </div>
    </section>
  );
}
