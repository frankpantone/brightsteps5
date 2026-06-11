import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResourceCard from "@/components/ResourceCard";
import EmptyState from "@/components/EmptyState";
import SafetyBanner from "@/components/SafetyBanner";
import { createClient } from "@/utils/supabase/server";
import { RESOURCE_TYPE_LABELS, type Resource } from "@/lib/types";

export const metadata: Metadata = { title: "Find treatment & support" };

const TYPE_FILTERS = Object.entries(RESOURCE_TYPE_LABELS);

const INSURANCE_FILTERS = [
  { key: "medicaid", label: "Accepts Medicaid" },
  { key: "private", label: "Accepts private insurance" },
  { key: "low_cost", label: "Low-cost / free" },
];

type Search = {
  q?: string;
  type?: string;
  insurance?: string;
};

export default async function ResourcesPage(props: {
  searchParams: Promise<Search>;
}) {
  const { q, type, insurance } = await props.searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase.from("resources").select("*").order("name");

  if (type && type in RESOURCE_TYPE_LABELS) {
    query = query.eq("type", type);
  }
  if (insurance === "medicaid") query = query.eq("accepts_medicaid", true);
  if (insurance === "private")
    query = query.eq("accepts_private_insurance", true);
  if (insurance === "low_cost") query = query.eq("low_cost", true);

  const term = q?.trim();
  const isZipSearch = Boolean(term && /^\d{3,10}$/.test(term));
  if (term) {
    if (isZipSearch) {
      // ZIP codes are geographic: the first digit is a broad region and the
      // first three digits are a local area. Match the whole region, then
      // rank exact ZIP and same-area matches first, so people see nearby
      // options instead of an empty page unless a facility shares their ZIP.
      query = query.like("zip_code", `${term[0]}%`);
    } else {
      query = query.or(
        `city.ilike.%${term}%,state.ilike.%${term}%,name.ilike.%${term}%`
      );
    }
  }

  const { data } = await query;
  let resources = (data ?? []) as Resource[];

  let zipNote: string | null = null;
  if (term && isZipSearch && resources.length > 0) {
    const areaPrefix = term.slice(0, 3);
    const proximityTier = (resource: Resource) =>
      resource.zip_code === term
        ? 0
        : resource.zip_code?.startsWith(areaPrefix)
          ? 1
          : 2;
    resources = [...resources].sort(
      (a, b) => proximityTier(a) - proximityTier(b)
    );
    if (!resources.some((resource) => resource.zip_code === term)) {
      zipNote = `Nothing listed exactly in ${term}, so here are the closest options in the surrounding region.`;
    }
  }

  let savedIds = new Set<string>();
  if (user) {
    const { data: saved } = await supabase
      .from("saved_resources")
      .select("resource_id")
      .eq("user_id", user.id);
    savedIds = new Set((saved ?? []).map((row) => row.resource_id));
  }

  const filterHref = (next: Partial<Search>) => {
    const params = new URLSearchParams();
    const merged = { q, type, insurance, ...next };
    if (merged.q) params.set("q", merged.q);
    if (merged.type) params.set("type", merged.type);
    if (merged.insurance) params.set("insurance", merged.insurance);
    const qs = params.toString();
    return qs ? `/resources?${qs}` : "/resources";
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold text-ink-900">
            Find help near you
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-ink-500">
            Search treatment programs, meetings, and crisis centers. Every
            level of care, every budget.
          </p>

          <form action="/resources" method="get" className="mt-6 flex max-w-xl gap-3">
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="City, state, or ZIP code"
              aria-label="Search by city, state, or ZIP code"
              className="flex-1 rounded-xl border border-sand-200 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-forest-400"
            />
            {type && <input type="hidden" name="type" value={type} />}
            {insurance && (
              <input type="hidden" name="insurance" value={insurance} />
            )}
            <button
              type="submit"
              className="rounded-xl bg-forest-600 px-6 py-3 font-semibold text-white shadow-soft transition hover:bg-forest-700"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a
              href={filterHref({ type: undefined })}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                !type
                  ? "bg-forest-600 text-white"
                  : "border border-sand-200 bg-white text-ink-700 hover:border-forest-300"
              }`}
            >
              All types
            </a>
            {TYPE_FILTERS.map(([value, label]) => (
              <a
                key={value}
                href={filterHref({ type: value })}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  type === value
                    ? "bg-forest-600 text-white"
                    : "border border-sand-200 bg-white text-ink-700 hover:border-forest-300"
                }`}
              >
                {label}
              </a>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {INSURANCE_FILTERS.map((filter) => (
              <a
                key={filter.key}
                href={filterHref({
                  insurance: insurance === filter.key ? undefined : filter.key,
                })}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  insurance === filter.key
                    ? "bg-mist-500 text-white"
                    : "border border-sand-200 bg-white text-ink-700 hover:border-mist-300"
                }`}
              >
                {filter.label}
              </a>
            ))}
          </div>

          {zipNote && (
            <p className="mt-6 rounded-xl border border-mist-200 bg-mist-50 px-4 py-3 text-sm text-ink-700">
              {zipNote}
            </p>
          )}

          {resources.length === 0 ? (
            <div className="mt-10">
              <EmptyState
                emoji="🔍"
                title="No matches just yet"
                description="Try a different city or state (our sample data covers New York and Florida), or remove a filter."
                ctaHref="/resources"
                ctaLabel="Clear search"
              />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {resources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  isSaved={savedIds.has(resource.id)}
                  signedIn={Boolean(user)}
                />
              ))}
            </div>
          )}

          <div className="mt-12">
            <SafetyBanner />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
