#!/usr/bin/env node
/**
 * SAMHSA Treatment Locator import for BrightSteps.
 *
 * Pulls substance-use treatment facilities for all US states from the public
 * findtreatment.gov API and loads them into the `resources` table, mapped to
 * the BrightSteps schema (type, insurance flags, low-cost flag).
 *
 * Usage:
 *   IMPORT_EMAIL=... IMPORT_PASSWORD=... node scripts/import-samhsa.mjs [STATE ...]
 *
 * The account must have role='admin' in profiles (RLS gates resource writes).
 * With no STATE arguments, imports all 50 states + DC. Re-running is safe:
 * facilities are deduplicated on (name, city, state).
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const EMAIL = process.env.IMPORT_EMAIL;
const PASSWORD = process.env.IMPORT_PASSWORD;

if (!SUPABASE_URL || !ANON_KEY || !EMAIL || !PASSWORD) {
  console.error(
    "Missing env. Need NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, IMPORT_EMAIL, IMPORT_PASSWORD."
  );
  process.exit(1);
}

const SAMHSA_URL = "https://findtreatment.gov/locator/exportsAsJson/v2";
const PAGE_SIZE = 100;
const REQUEST_DELAY_MS = 700;
const INSERT_BATCH = 500;

// SAMHSA state IDs + rough state-center coordinates, from the official docs.
const STATES = [
  ["AL", 19, 32.806671, -86.79113], ["AK", 20, 61.570716, -152.404419],
  ["AZ", 21, 33.729759, -111.431221], ["AR", 22, 34.969704, -92.373123],
  ["CA", 23, 36.116203, -119.681564], ["CO", 24, 39.059811, -105.311104],
  ["CT", 25, 41.767, -72.677], ["DE", 26, 39.161921, -75.526755],
  ["FL", 28, 27.4518, -82.1873], ["GA", 29, 32.9866, -83.6487],
  ["HI", 30, 21.1098, -157.5311], ["ID", 31, 44.2619, -114.742],
  ["IL", 32, 40.349457, -88.986137], ["IN", 33, 39.790942, -86.147685],
  ["IA", 34, 42.590954, -93.620866], ["KS", 35, 38.572954, -98.580696],
  ["KY", 36, 37.669037, -84.670067], ["LA", 37, 31.161801, -91.8749],
  ["ME", 1, 44.323535, -69.765261], ["MD", 18, 39.161921, -75.526755],
  ["MA", 3, 42.2352, -71.0275], ["MI", 2, 43.326618, -84.536095],
  ["MN", 38, 45.7326, -93.9196], ["MS", 39, 32.7673, -89.6812],
  ["MO", 40, 38.572954, -92.189283], ["MT", 4, 47.042418, -109.633835],
  ["NE", 41, 41.590939, -99.836009], ["NV", 12, 38.313515, -117.055374],
  ["NH", 42, 43.452492, -71.563896], ["NJ", 13, 40.31405, -74.756138],
  ["NM", 43, 34.833851, -106.207825], ["NY", 5, 42.659829, -75.615369],
  ["NC", 6, 35.771, -78.638], ["ND", 44, 47.607934, -101.002012],
  ["OH", 7, 40.31405, -82.707456], ["OK", 45, 35.482309, -97.534994],
  ["OR", 46, 44.931109, -120.618042], ["PA", 8, 40.269789, -76.875613],
  ["RI", 9, 41.82355, -71.422132], ["SC", 47, 33.76, -80.771],
  ["SD", 48, 44.266, -99.793], ["TN", 10, 35.771, -86.282],
  ["TX", 11, 31.106, -97.6475], ["UT", 14, 39.161921, -111.313726],
  ["VT", 49, 44.26639, -72.57194], ["VA", 50, 37.54, -78.86],
  ["WA", 15, 47.042418, -120.618042], ["WV", 51, 38.349497, -81.633294],
  ["WI", 16, 44.268543, -89.616508], ["WY", 52, 42.906847, -107.556114],
  ["DC", 27, 38.913611, -77.013222],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function serviceText(facility, code) {
  return (facility.services ?? [])
    .filter((s) => s.f2 === code)
    .map((s) => s.f3 ?? "")
    .join("; ")
    .toLowerCase();
}

function transform(facility) {
  const settings = serviceText(facility, "SET");
  const careTypes = serviceText(facility, "TC");
  const opioid = serviceText(facility, "OT");
  const payment = serviceText(facility, "PAY") + "; " + serviceText(facility, "FAP");

  // Priority: residential beds > detox as a declared type of care > MAT >
  // general outpatient. TC ("Type of Care") is the authoritative detox
  // signal; checking MAT first buried nearly all detox facilities.
  let type = "outpatient";
  if (settings.includes("residential") || settings.includes("hospital inpatient")) {
    type = "inpatient";
  } else if (careTypes.includes("detox")) {
    type = "detox";
  } else if (
    settings.includes("methadone/buprenorphine") ||
    opioid.includes("methadone") ||
    opioid.includes("buprenorphine") ||
    opioid.includes("naltrexone")
  ) {
    type = "mat";
  }

  const name = (facility.name1 ?? facility.name2 ?? "").trim();
  if (!name || !facility.state) return null;

  // Compact human-readable summary of settings for the notes field.
  const rawSettings = (facility.services ?? [])
    .filter((s) => s.f2 === "SET")
    .map((s) => s.f3 ?? "")
    .join("; ");
  const notes = [facility.name2?.trim(), rawSettings && `Services: ${rawSettings}`]
    .filter(Boolean)
    .join(". ")
    .slice(0, 500) || null;

  return {
    name: name.slice(0, 200),
    type,
    address: [facility.street1, facility.street2].filter(Boolean).join(" ").trim() || null,
    city: facility.city?.trim() || null,
    state: facility.state?.trim() || null,
    zip_code: facility.zip?.trim() || null,
    phone: facility.phone?.trim() || facility.intake1?.trim() || null,
    website: facility.website?.trim() || null,
    accepts_medicaid: payment.includes("medicaid"),
    accepts_medicare: payment.includes("medicare"),
    accepts_private_insurance: payment.includes("private health insurance"),
    low_cost:
      payment.includes("sliding fee") ||
      payment.includes("payment assistance") ||
      payment.includes("no payment accepted"),
    notes,
  };
}

async function fetchStatePage(samhsaId, lat, lng, page) {
  const params = new URLSearchParams({
    sAddr: `"${lng},${lat}"`,
    limitType: "0",
    limitValue: String(samhsaId),
    sType: "SA",
    pageSize: String(PAGE_SIZE),
    page: String(page),
    sort: "0",
  });
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${SAMHSA_URL}?${params}`, {
        headers: {
          "User-Agent": "BrightSteps-Recovery-Platform/1.0",
          Accept: "application/json",
        },
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) return { rows: [], totalPages: 1 };
      const data = await res.json();
      return { rows: data.rows ?? [], totalPages: data.totalPages ?? 1 };
    } catch (err) {
      if (attempt === 3) {
        console.error(`  fetch failed (page ${page}): ${err.message}`);
        return { rows: [], totalPages: 1 };
      }
      await sleep(3000 * attempt);
    }
  }
}

async function main() {
  const supabase = createClient(SUPABASE_URL, ANON_KEY);
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: EMAIL,
    password: PASSWORD,
  });
  if (authError) {
    console.error("Sign-in failed:", authError.message);
    process.exit(1);
  }

  const only = process.argv.slice(2).map((s) => s.toUpperCase());
  const states = only.length > 0 ? STATES.filter(([code]) => only.includes(code)) : STATES;

  const seen = new Set();
  let totalInserted = 0;

  for (const [code, samhsaId, lat, lng] of states) {
    let page = 1;
    let totalPages = 1;
    const rows = [];

    do {
      const result = await fetchStatePage(samhsaId, lat, lng, page);
      totalPages = result.totalPages;
      rows.push(...result.rows);
      page += 1;
      await sleep(REQUEST_DELAY_MS);
    } while (page <= totalPages);

    const facilities = rows
      .map(transform)
      .filter(Boolean)
      .filter((f) => {
        const key = `${f.name}|${f.city}|${f.state}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    let inserted = 0;
    for (let i = 0; i < facilities.length; i += INSERT_BATCH) {
      const batch = facilities.slice(i, i + INSERT_BATCH);
      const { error } = await supabase
        .from("resources")
        .upsert(batch, { onConflict: "name,city,state", ignoreDuplicates: true });
      if (error) {
        console.error(`  ${code} batch insert error: ${error.message}`);
      } else {
        inserted += batch.length;
      }
    }

    totalInserted += inserted;
    console.log(`${code}: fetched ${rows.length}, loaded ${inserted} (running total ${totalInserted})`);
  }

  const { count } = await supabase
    .from("resources")
    .select("id", { count: "exact", head: true });
  console.log(`\nDone. resources table now holds ${count} facilities.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
