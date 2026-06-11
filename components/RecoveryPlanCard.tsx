import type { PlanJson } from "@/lib/types";

export default function RecoveryPlanCard({
  title,
  summary,
  planJson,
}: {
  title: string | null;
  summary: string | null;
  planJson: PlanJson;
}) {
  const details: { heading: string; body: React.ReactNode }[] = [];

  if (planJson.immediate_next_step) {
    details.push({
      heading: "Immediate next step",
      body: <p>{planJson.immediate_next_step}</p>,
    });
  }
  if (planJson.treatment_options.length > 0) {
    details.push({
      heading: "Treatment options to consider",
      body: (
        <ul className="list-disc space-y-1 pl-5">
          {planJson.treatment_options.map((option) => (
            <li key={option}>{option}</li>
          ))}
        </ul>
      ),
    });
  }
  if (planJson.what_to_prepare.length > 0) {
    details.push({
      heading: "What to prepare",
      body: (
        <ul className="list-disc space-y-1 pl-5">
          {planJson.what_to_prepare.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ),
    });
  }
  if (planJson.transportation_plan) {
    details.push({
      heading: "Transportation plan",
      body: <p>{planJson.transportation_plan}</p>,
    });
  }
  if (planJson.timeline) {
    details.push({
      heading: "Suggested timeline",
      body: <p>{planJson.timeline}</p>,
    });
  }
  if (planJson.questions_to_ask.length > 0) {
    details.push({
      heading: "Questions to ask facilities",
      body: (
        <ul className="list-disc space-y-1 pl-5">
          {planJson.questions_to_ask.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      ),
    });
  }

  return (
    <div className="rounded-3xl border border-forest-100 bg-gradient-to-br from-forest-50 to-cream-50 p-6 sm:p-8 shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-widest text-forest-500">
        Your recovery plan
      </p>
      <h2 className="mt-1 text-2xl font-bold text-ink-900">
        {title ?? "My Recovery Plan"}
      </h2>
      {summary && <p className="mt-2 text-ink-700">{summary}</p>}

      {details.length > 0 && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {details.map((detail) => (
            <div
              key={detail.heading}
              className="rounded-2xl border border-cream-200 bg-white/80 p-5"
            >
              <h3 className="font-semibold text-forest-700">
                {detail.heading}
              </h3>
              <div className="mt-2 text-sm leading-relaxed text-ink-700">
                {detail.body}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          disabled
          title="Coming soon"
          className="cursor-not-allowed rounded-xl border border-sand-200 bg-white px-5 py-2.5 text-sm font-medium text-ink-500 opacity-70"
        >
          Share plan (coming soon)
        </button>
        <button
          disabled
          title="Coming soon"
          className="cursor-not-allowed rounded-xl border border-sand-200 bg-white px-5 py-2.5 text-sm font-medium text-ink-500 opacity-70"
        >
          Download plan (coming soon)
        </button>
      </div>
    </div>
  );
}
