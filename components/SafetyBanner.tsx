export default function SafetyBanner() {
  return (
    <div className="rounded-2xl border border-mist-200 bg-mist-50 px-5 py-4">
      <p className="text-sm text-ink-700">
        <span className="font-semibold text-mist-600">
          If you&apos;re in crisis:
        </span>{" "}
        call or text{" "}
        <a href="tel:988" className="font-bold text-mist-600 underline">
          988
        </a>{" "}
        (Suicide &amp; Crisis Lifeline, 24/7) or call{" "}
        <a href="tel:911" className="font-bold text-mist-600 underline">
          911
        </a>{" "}
        for a medical emergency. You don&apos;t have to face this alone.
      </p>
    </div>
  );
}
