"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  togglePlanItem,
  addPlanItem,
  removePlanItem,
} from "@/app/plan/actions";
import type { PlanSection } from "@/lib/types";

type Props = {
  planId: string;
  sections: PlanSection[];
};

const SECTION_EMOJI: Record<string, string> = {
  today: "☀️",
  next_24_hours: "🌙",
  this_week: "📅",
  ongoing_support: "🌱",
};

export default function PlanChecklist({ planId, sections }: Props) {
  const [, startTransition] = useTransition();
  const [optimisticSections, applyOptimistic] = useOptimistic(
    sections,
    (
      current,
      update: { type: "toggle"; itemId: string; done: boolean } | { type: "remove"; itemId: string }
    ) =>
      current.map((section) => ({
        ...section,
        items:
          update.type === "toggle"
            ? section.items.map((item) =>
                item.id === update.itemId
                  ? { ...item, done: update.done }
                  : item
              )
            : section.items.filter((item) => item.id !== update.itemId),
      }))
  );

  return (
    <div className="space-y-6">
      {optimisticSections.map((section) => (
        <SectionCard
          key={section.id}
          planId={planId}
          section={section}
          onToggle={(itemId, done) =>
            startTransition(async () => {
              applyOptimistic({ type: "toggle", itemId, done });
              await togglePlanItem(planId, itemId, done);
            })
          }
          onRemove={(itemId) =>
            startTransition(async () => {
              applyOptimistic({ type: "remove", itemId });
              await removePlanItem(planId, itemId);
            })
          }
        />
      ))}
    </div>
  );
}

function SectionCard({
  planId,
  section,
  onToggle,
  onRemove,
}: {
  planId: string;
  section: PlanSection;
  onToggle: (itemId: string, done: boolean) => void;
  onRemove: (itemId: string) => void;
}) {
  const [newItem, setNewItem] = useState("");
  const [pending, startTransition] = useTransition();

  const doneCount = section.items.filter((item) => item.done).length;

  return (
    <section className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-ink-900">
          <span aria-hidden className="mr-2">
            {SECTION_EMOJI[section.id] ?? "•"}
          </span>
          {section.title}
        </h3>
        {section.items.length > 0 && (
          <span className="text-sm text-ink-500">
            {doneCount}/{section.items.length} done
          </span>
        )}
      </div>

      <ul className="mt-4 space-y-2">
        {section.items.length === 0 && (
          <li className="text-sm text-ink-500">
            Nothing here yet — add a small step below.
          </li>
        )}
        {section.items.map((item) => (
          <li
            key={item.id}
            className="group flex items-start gap-3 rounded-xl border border-cream-200 bg-cream-50 px-4 py-3"
          >
            <input
              id={`item-${item.id}`}
              type="checkbox"
              checked={item.done}
              onChange={(e) => onToggle(item.id, e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-forest-600"
            />
            <label
              htmlFor={`item-${item.id}`}
              className={`flex-1 cursor-pointer text-[15px] ${
                item.done ? "text-ink-500 line-through" : "text-ink-700"
              }`}
            >
              {item.text}
            </label>
            <button
              onClick={() => onRemove(item.id)}
              aria-label={`Remove "${item.text}"`}
              className="text-ink-500/50 opacity-0 transition hover:text-red-600 group-hover:opacity-100"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = newItem.trim();
          if (!text) return;
          setNewItem("");
          startTransition(async () => {
            await addPlanItem(planId, section.id, text);
          });
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add your own step…"
          aria-label={`Add a step to ${section.title}`}
          className="flex-1 rounded-xl border border-sand-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400"
        />
        <button
          type="submit"
          disabled={pending || !newItem.trim()}
          className="rounded-xl border border-forest-200 px-4 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-50 disabled:opacity-50"
        >
          Add
        </button>
      </form>
    </section>
  );
}
