"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PlanGeneratorButton({
  hasPlan,
}: {
  hasPlan: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.push("/plan");
      // Re-fetch server data in case we're already on /plan.
      router.refresh();
    } catch {
      setError("We couldn't reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        onClick={generate}
        disabled={pending}
        className="w-full rounded-xl bg-mist-500 px-6 py-3.5 font-semibold text-white shadow-soft transition hover:bg-mist-600 disabled:opacity-60 sm:w-auto"
      >
        {pending
          ? "Nia is building your plan…"
          : hasPlan
            ? "Rebuild my recovery plan"
            : "Build my recovery plan"}
      </button>
      {hasPlan && !pending && (
        <p className="mt-2 text-xs text-ink-500">
          Rebuilding replaces your current plan with a fresh one.
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
