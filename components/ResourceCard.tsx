import { RESOURCE_TYPE_LABELS, type Resource } from "@/lib/types";
import { toggleSaveResource, addResourceToPlan } from "@/app/resources/actions";

const TYPE_BADGES: Record<string, string> = {
  detox: "bg-mist-100 text-mist-600",
  inpatient: "bg-forest-100 text-forest-700",
  outpatient: "bg-forest-50 text-forest-600",
  mat: "bg-sand-200 text-ink-700",
  meeting: "bg-cream-200 text-ink-700",
  crisis: "bg-red-50 text-red-700",
};

type Props = {
  resource: Resource;
  isSaved?: boolean;
  signedIn?: boolean;
};

export default function ResourceCard({ resource, isSaved, signedIn }: Props) {
  const insurance = [
    resource.accepts_medicaid && "Medicaid",
    resource.accepts_medicare && "Medicare",
    resource.accepts_private_insurance && "Private insurance",
    resource.low_cost && "Low-cost / free options",
  ].filter(Boolean) as string[];

  return (
    <article className="flex flex-col rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-ink-900">{resource.name}</h3>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${TYPE_BADGES[resource.type] ?? "bg-cream-200 text-ink-700"}`}
        >
          {RESOURCE_TYPE_LABELS[resource.type] ?? resource.type}
        </span>
      </div>

      <dl className="mt-3 space-y-1.5 text-sm text-ink-700">
        {resource.address && (
          <div className="flex gap-2">
            <dt aria-hidden>📍</dt>
            <dd>
              {resource.address}, {resource.city}, {resource.state}{" "}
              {resource.zip_code}
            </dd>
          </div>
        )}
        {resource.phone && (
          <div className="flex gap-2">
            <dt aria-hidden>📞</dt>
            <dd>
              <a
                href={`tel:${resource.phone.replace(/[^\d+]/g, "")}`}
                className="font-medium text-forest-600 hover:underline"
              >
                {resource.phone}
              </a>
            </dd>
          </div>
        )}
        {resource.website && (
          <div className="flex gap-2">
            <dt aria-hidden>🌐</dt>
            <dd>
              <a
                href={resource.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-forest-600 hover:underline"
              >
                Visit website
              </a>
            </dd>
          </div>
        )}
        <div className="flex gap-2">
          <dt aria-hidden>🚗</dt>
          <dd className="text-ink-500">Distance: available soon</dd>
        </div>
      </dl>

      {insurance.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {insurance.map((label) => (
            <span
              key={label}
              className="rounded-full bg-forest-50 px-2.5 py-1 text-xs font-medium text-forest-700"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {resource.notes && (
        <p className="mt-3 text-sm text-ink-500">{resource.notes}</p>
      )}

      <div className="mt-auto flex gap-2 pt-5">
        {signedIn ? (
          <>
            <form action={toggleSaveResource} className="flex-1">
              <input type="hidden" name="resource_id" value={resource.id} />
              <button
                type="submit"
                className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  isSaved
                    ? "bg-forest-100 text-forest-700 hover:bg-forest-200"
                    : "border border-forest-200 text-forest-700 hover:bg-forest-50"
                }`}
              >
                {isSaved ? "✓ Saved" : "Save resource"}
              </button>
            </form>
            <form action={addResourceToPlan} className="flex-1">
              <input type="hidden" name="resource_id" value={resource.id} />
              <button
                type="submit"
                className="w-full rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700"
              >
                Add to plan
              </button>
            </form>
          </>
        ) : (
          <a
            href="/login?next=/resources"
            className="w-full rounded-xl border border-forest-200 px-4 py-2.5 text-center text-sm font-semibold text-forest-700 transition hover:bg-forest-50"
          >
            Sign in to save
          </a>
        )}
      </div>
    </article>
  );
}
