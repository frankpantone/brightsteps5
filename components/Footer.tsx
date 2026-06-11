import Link from "next/link";
import SafetyBanner from "./SafetyBanner";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-cream-200 bg-cream-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <SafetyBanner />
        <div className="mt-8 flex flex-col items-start justify-between gap-6 md:flex-row">
          <div>
            <p className="text-lg font-bold text-forest-700">
              Bright<span className="text-forest-400">Steps</span>
            </p>
            <p className="mt-1 max-w-sm text-sm text-ink-500">
              A calm place to find treatment, build a plan, and take recovery
              one bright step at a time.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
            <Link href="/resources" className="text-ink-700 hover:text-forest-600">
              Find treatment
            </Link>
            <Link href="/kai" className="text-ink-700 hover:text-forest-600">
              Talk to Kai
            </Link>
            <Link href="/family" className="text-ink-700 hover:text-forest-600">
              For families
            </Link>
            <Link href="/nia" className="text-ink-700 hover:text-forest-600">
              Plan with Nia
            </Link>
          </div>
        </div>
        <p className="mt-8 text-xs text-ink-500">
          BrightSteps is a support and navigation tool — not a medical
          provider, therapist, or emergency service. Resource listings are
          sample data for this preview.
        </p>
      </div>
    </footer>
  );
}
