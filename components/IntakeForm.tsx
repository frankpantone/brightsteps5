"use client";

import { useActionState } from "react";
import { submitIntake, type IntakeState } from "@/app/onboarding/actions";
import {
  HELP_TYPE_OPTIONS,
  SUBSTANCE_OPTIONS,
  URGENCY_OPTIONS,
  INSURANCE_OPTIONS,
  TRANSPORTATION_OPTIONS,
} from "@/lib/intakeOptions";

type Option = { value: string; label: string };

function RadioCardGroup({
  legend,
  name,
  options,
  hint,
}: {
  legend: string;
  name: string;
  options: Option[];
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="text-base font-semibold text-ink-900">
        {legend}
      </legend>
      {hint && <p className="mt-0.5 text-sm text-ink-500">{hint}</p>}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand-200 bg-white px-4 py-3 transition hover:border-forest-300 has-checked:border-forest-500 has-checked:bg-forest-50"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              className="size-4 accent-forest-600"
            />
            <span className="text-sm text-ink-700">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function IntakeForm({
  defaultFirstName,
}: {
  defaultFirstName?: string | null;
}) {
  const [state, formAction, pending] = useActionState<IntakeState, FormData>(
    submitIntake,
    {}
  );

  return (
    <form action={formAction} className="space-y-10">
      <section className="space-y-4">
        <div>
          <label
            htmlFor="first_name"
            className="text-base font-semibold text-ink-900"
          >
            What should we call you?
          </label>
          <p className="mt-0.5 text-sm text-ink-500">
            A first name or nickname is fine.
          </p>
          <input
            id="first_name"
            name="first_name"
            type="text"
            defaultValue={defaultFirstName ?? ""}
            className="mt-3 w-full max-w-sm rounded-xl border border-sand-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-forest-400"
            placeholder="Your name"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="zip_code"
              className="block text-sm font-medium text-ink-700 mb-1.5"
            >
              ZIP code
            </label>
            <input
              id="zip_code"
              name="zip_code"
              inputMode="numeric"
              maxLength={10}
              className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-forest-400"
              placeholder="e.g. 10025"
            />
          </div>
          <div>
            <label
              htmlFor="city"
              className="block text-sm font-medium text-ink-700 mb-1.5"
            >
              City
            </label>
            <input
              id="city"
              name="city"
              className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-forest-400"
              placeholder="e.g. Brooklyn"
            />
          </div>
          <div>
            <label
              htmlFor="state"
              className="block text-sm font-medium text-ink-700 mb-1.5"
            >
              State
            </label>
            <input
              id="state"
              name="state"
              maxLength={2}
              className="w-full rounded-xl border border-sand-200 bg-white px-4 py-3 uppercase focus:outline-none focus:ring-2 focus:ring-forest-400"
              placeholder="NY"
            />
          </div>
        </div>
      </section>

      <RadioCardGroup
        legend="What kind of help are you looking for?"
        name="help_type"
        options={HELP_TYPE_OPTIONS}
        hint="There's no wrong answer — this just helps us point you in the right direction."
      />

      <RadioCardGroup
        legend="Is there a substance you're most concerned about?"
        name="substance_type"
        options={SUBSTANCE_OPTIONS}
      />

      <RadioCardGroup
        legend="How soon do you need support?"
        name="urgency"
        options={URGENCY_OPTIONS}
      />

      <RadioCardGroup
        legend="How would care be paid for?"
        name="insurance_type"
        options={INSURANCE_OPTIONS}
        hint="Many options exist at every level, including free ones."
      />

      <RadioCardGroup
        legend="Would getting to appointments be a challenge?"
        name="transportation_need"
        options={TRANSPORTATION_OPTIONS}
      />

      <div>
        <label
          htmlFor="notes"
          className="text-base font-semibold text-ink-900"
        >
          Anything else you&apos;d like us to know?
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          className="mt-3 w-full rounded-xl border border-sand-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-forest-400"
          placeholder="Totally optional."
        />
      </div>

      {state.error && (
        <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-forest-600 px-8 py-3 font-semibold text-white shadow-soft transition hover:bg-forest-700 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save and continue"}
        </button>
        <p className="text-sm text-ink-500">
          Every question is optional. You can update this any time.
        </p>
      </div>
    </form>
  );
}
