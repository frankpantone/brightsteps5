import { RESOURCE_TYPE_LABELS, type Resource } from "@/lib/types";

const inputClass =
  "w-full rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400";

export default function AdminResourceForm({
  action,
  resource,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  resource?: Resource;
  submitLabel: string;
}) {
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {resource && <input type="hidden" name="id" value={resource.id} />}

      <label className="text-sm font-medium text-ink-700">
        Name *
        <input
          name="name"
          required
          defaultValue={resource?.name ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <label className="text-sm font-medium text-ink-700">
        Type *
        <select
          name="type"
          required
          defaultValue={resource?.type ?? "outpatient"}
          className={`mt-1 ${inputClass}`}
        >
          {Object.entries(RESOURCE_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="text-sm font-medium text-ink-700 sm:col-span-2">
        Address
        <input
          name="address"
          defaultValue={resource?.address ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <label className="text-sm font-medium text-ink-700">
        City
        <input
          name="city"
          defaultValue={resource?.city ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-ink-700">
          State
          <input
            name="state"
            maxLength={2}
            defaultValue={resource?.state ?? ""}
            className={`mt-1 uppercase ${inputClass}`}
          />
        </label>
        <label className="text-sm font-medium text-ink-700">
          ZIP
          <input
            name="zip_code"
            defaultValue={resource?.zip_code ?? ""}
            className={`mt-1 ${inputClass}`}
          />
        </label>
      </div>

      <label className="text-sm font-medium text-ink-700">
        Phone
        <input
          name="phone"
          defaultValue={resource?.phone ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <label className="text-sm font-medium text-ink-700">
        Website
        <input
          name="website"
          type="url"
          defaultValue={resource?.website ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium text-ink-700">
          Coverage & cost
        </legend>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-700">
          {(
            [
              ["accepts_medicaid", "Medicaid", resource?.accepts_medicaid],
              ["accepts_medicare", "Medicare", resource?.accepts_medicare],
              [
                "accepts_private_insurance",
                "Private insurance",
                resource?.accepts_private_insurance,
              ],
              ["low_cost", "Low-cost / free", resource?.low_cost],
            ] as const
          ).map(([name, label, checked]) => (
            <label key={name} className="flex items-center gap-2">
              <input
                type="checkbox"
                name={name}
                defaultChecked={checked ?? false}
                className="size-4 accent-forest-600"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="text-sm font-medium text-ink-700 sm:col-span-2">
        Notes
        <textarea
          name="notes"
          rows={2}
          defaultValue={resource?.notes ?? ""}
          className={`mt-1 ${inputClass}`}
        />
      </label>

      <div className="sm:col-span-2">
        <button
          type="submit"
          className="rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-forest-700"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
