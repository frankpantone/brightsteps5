import type { SupabaseClient } from "@supabase/supabase-js";
import { RESOURCE_TYPE_LABELS, type Resource, type ResourceType } from "@/lib/types";

// Which facility types best serve each intake help_type, in priority order.
const HELP_TYPE_TO_RESOURCE_TYPES: Record<string, ResourceType[]> = {
  detox: ["detox", "inpatient"],
  inpatient: ["inpatient", "detox"],
  outpatient: ["outpatient", "mat"],
  meetings: ["meeting"],
  emotional_support: ["meeting", "crisis"],
  family_support: ["meeting"],
};

export type MatchCriteria = {
  state?: string | null;
  zip?: string | null;
  helpType?: string | null;
  insuranceType?: string | null;
  urgency?: string | null;
  limit?: number;
};

function insuranceFits(resource: Resource, insuranceType?: string | null) {
  switch (insuranceType) {
    case "medicaid":
      return resource.accepts_medicaid;
    case "medicare":
      return resource.accepts_medicare;
    case "private":
      return resource.accepts_private_insurance;
    case "none":
      return resource.low_cost;
    default:
      return true;
  }
}

/**
 * Pull the facilities from the database that best fit what we know about the
 * user, ranked by care-type fit, insurance fit, and location. Falls back to
 * the full catalog when nothing matches their area, so Nia always has
 * something concrete to work with.
 */
export async function findMatchingResources(
  supabase: SupabaseClient,
  criteria: MatchCriteria
): Promise<Resource[]> {
  let query = supabase.from("resources").select("*");
  if (criteria.state) {
    query = query.ilike("state", criteria.state);
  } else if (criteria.zip) {
    query = query.like("zip_code", `${criteria.zip[0]}%`);
  }

  let { data } = await query;
  let resources = (data ?? []) as Resource[];

  if (resources.length === 0) {
    const { data: all } = await supabase.from("resources").select("*");
    resources = (all ?? []) as Resource[];
  }

  const preferredTypes = criteria.helpType
    ? HELP_TYPE_TO_RESOURCE_TYPES[criteria.helpType]
    : undefined;
  const areaPrefix = criteria.zip?.slice(0, 3);

  const score = (resource: Resource) => {
    let s = 0;
    if (preferredTypes) {
      const index = preferredTypes.indexOf(resource.type);
      if (index !== -1) s += (preferredTypes.length - index) * 10;
    } else {
      s += 5;
    }
    if (insuranceFits(resource, criteria.insuranceType)) s += 8;
    if (resource.low_cost) s += 1;
    if (criteria.urgency === "today" && resource.type === "crisis") s += 12;
    if (areaPrefix && resource.zip_code?.startsWith(areaPrefix)) s += 3;
    return s;
  };

  return [...resources]
    .sort((a, b) => score(b) - score(a))
    .slice(0, criteria.limit ?? 6);
}

/** Render one facility as a compact line for an AI prompt. */
export function describeResourceForPrompt(resource: Resource): string {
  const insurance =
    [
      resource.accepts_medicaid && "Medicaid",
      resource.accepts_medicare && "Medicare",
      resource.accepts_private_insurance && "private insurance",
      resource.low_cost && "low-cost/free options",
    ]
      .filter(Boolean)
      .join(", ") || "insurance unknown";

  const parts = [
    `${resource.name} — ${RESOURCE_TYPE_LABELS[resource.type] ?? resource.type}`,
    [resource.city, resource.state].filter(Boolean).join(", "),
    resource.phone ? `Phone: ${resource.phone}` : null,
    `Accepts: ${insurance}`,
    resource.notes,
  ].filter(Boolean);

  return parts.join(". ");
}
