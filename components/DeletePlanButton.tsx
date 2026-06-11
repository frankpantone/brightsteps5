"use client";

import { useState, useTransition } from "react";
import { deletePlan } from "@/app/plan/actions";

export default function DeletePlanButton({ planId }: { planId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="rounded-xl border border-sand-200 bg-white px-5 py-2.5 text-sm font-medium text-ink-500 transition hover:border-red-200 hover:text-red-600"
      >
        Delete plan
      </button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5">
      <span className="text-sm text-ink-700">
        Delete this plan? This can&apos;t be undone.
      </span>
      <button
        onClick={() => startTransition(() => deletePlan(planId))}
        disabled={pending}
        className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        Keep it
      </button>
    </span>
  );
}
