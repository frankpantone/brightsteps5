"use client";

export default function CrisisModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="crisis-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lifted">
        <h2 id="crisis-modal-title" className="text-xl font-bold text-ink-900">
          Your safety comes first
        </h2>
        <p className="mt-2 text-ink-700">
          It sounds like you may need immediate support. Please reach out to
          real people who can help right now:
        </p>
        <div className="mt-5 space-y-3">
          <a
            href="tel:911"
            className="block rounded-xl bg-red-600 px-5 py-3.5 text-center font-bold text-white transition hover:bg-red-700"
          >
            Call 911 — medical emergency
          </a>
          <a
            href="tel:988"
            className="block rounded-xl bg-mist-500 px-5 py-3.5 text-center font-bold text-white transition hover:bg-mist-600"
          >
            Call or text 988 — crisis support
          </a>
        </div>
        <p className="mt-4 text-sm text-ink-500">
          The 988 Suicide &amp; Crisis Lifeline is free, confidential, and
          available 24/7 in the U.S.
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl border border-sand-200 px-5 py-3 font-medium text-ink-700 transition hover:bg-cream-100"
        >
          I&apos;m safe — continue
        </button>
      </div>
    </div>
  );
}
