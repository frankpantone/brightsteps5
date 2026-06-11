#!/usr/bin/env node
/**
 * Imports crisis centers and NA meetings into the BrightSteps `resources` table.
 *
 * - Crisis centers: SAMHSA mental-health locator (findtreatment.gov, sType=MH),
 *   keeping facilities that report psychiatric emergency / crisis services (EMS).
 * - NA meetings: BMLT aggregator (aggregator.bmltenabled.org), US meetings only,
 *   one row per group (name+city+state) with the weekly schedule in notes.
 *
 * Usage:
 *   IMPORT_EMAIL=... IMPORT_PASSWORD=... node scripts/import-meetings-crisis.mjs [crisis|meetings]
 *
 * The account must have role='admin' in profiles. Re-running is safe: rows are
 * deduplicated on (name, city, state). AA meetings have no central public API
 * (Meeting Guide feeds are per-intergroup), so they are not covered here.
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

const INSERT_BATCH = 500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const US_STATE_CODES = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY","DC",
]);

const STATE_NAME_TO_CODE = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA",
  colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL", georgia: "GA",
  hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA",
  kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD",
  massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS",
  missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV",
  "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY",
  "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK",
  oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC",
  "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT",
  virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI",
  wyoming: "WY", "district of columbia": "DC",
};

function normalizeState(value) {
  const raw = (value ?? "").trim();
  if (US_STATE_CODES.has(raw.toUpperCase())) return raw.toUpperCase();
  return STATE_NAME_TO_CODE[raw.toLowerCase()] ?? null;
}

async function batchedUpsert(supabase, rows, label) {
  let loaded = 0;
  for (let i = 0; i < rows.length; i += INSERT_BATCH) {
    const batch = rows.slice(i, i + INSERT_BATCH);
    const { error } = await supabase
      .from("resources")
      .upsert(batch, { onConflict: "name,city,state", ignoreDuplicates: true });
    if (error) console.error(`  ${label} batch error: ${error.message}`);
    else loaded += batch.length;
  }
  return loaded;
}

// ---------------------------------------------------------------------------
// Crisis centers from SAMHSA mental-health locator
// ---------------------------------------------------------------------------

// SAMHSA state IDs + state-center coordinates, from the official docs.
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

function serviceText(facility, code) {
  return (facility.services ?? [])
    .filter((s) => s.f2 === code)
    .map((s) => s.f3 ?? "")
    .join("; ");
}

async function fetchSamhsaPage(samhsaId, lat, lng, page) {
  const params = new URLSearchParams({
    sAddr: `"${lng},${lat}"`,
    limitType: "0",
    limitValue: String(samhsaId),
    sType: "MH",
    pageSize: "100",
    page: String(page),
    sort: "0",
  });
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(
        `https://findtreatment.gov/locator/exportsAsJson/v2?${params}`,
        {
          headers: {
            "User-Agent": "BrightSteps-Recovery-Platform/1.0",
            Accept: "application/json",
          },
        }
      );
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) return { rows: [], totalPages: 1 };
      const data = await res.json();
      return { rows: data.rows ?? [], totalPages: data.totalPages ?? 1 };
    } catch (err) {
      if (attempt === 3) {
        console.error(`  SAMHSA fetch failed (page ${page}): ${err.message}`);
        return { rows: [], totalPages: 1 };
      }
      await sleep(3000 * attempt);
    }
  }
}

function transformCrisis(facility) {
  const ems = serviceText(facility, "EMS");
  const emsLower = ems.toLowerCase();
  if (!emsLower.includes("crisis") && !emsLower.includes("psychiatric emergency")) {
    return null;
  }

  const name = (facility.name1 ?? facility.name2 ?? "").trim();
  const state = normalizeState(facility.state);
  if (!name || !state) return null;

  const payment = (serviceText(facility, "PAY") + "; " + serviceText(facility, "FAP")).toLowerCase();

  return {
    name: name.slice(0, 200),
    type: "crisis",
    address: [facility.street1, facility.street2].filter(Boolean).join(" ").trim() || null,
    city: facility.city?.trim() || null,
    state,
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
    notes: `Crisis services: ${ems}`.slice(0, 500),
  };
}

async function importCrisis(supabase) {
  console.log("=== Crisis centers (SAMHSA MH locator) ===");
  let total = 0;
  for (const [code, samhsaId, lat, lng] of STATES) {
    let page = 1;
    let totalPages = 1;
    const rows = [];
    do {
      const result = await fetchSamhsaPage(samhsaId, lat, lng, page);
      totalPages = result.totalPages;
      rows.push(...result.rows);
      page += 1;
      await sleep(700);
    } while (page <= totalPages);

    const seen = new Set();
    const centers = rows
      .map(transformCrisis)
      .filter(Boolean)
      .filter((f) => {
        const key = `${f.name}|${f.city}|${f.state}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    const loaded = await batchedUpsert(supabase, centers, code);
    total += loaded;
    console.log(`${code}: ${rows.length} MH facilities, ${centers.length} with crisis services, loaded ${loaded} (total ${total})`);
  }
  return total;
}

// ---------------------------------------------------------------------------
// NA meetings from the BMLT aggregator
// ---------------------------------------------------------------------------

const WEEKDAYS = ["", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatTime(value) {
  const [h, m] = (value ?? "").split(":").map(Number);
  if (Number.isNaN(h)) return null;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m ?? 0).padStart(2, "0")} ${suffix}`;
}

async function fetchBmltPage(pageNum, pageSize) {
  const url = `https://aggregator.bmltenabled.org/main_server/client_interface/json/?switcher=GetSearchResults&page_size=${pageSize}&page_num=${pageNum}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "BrightSteps-Recovery-Platform/1.0" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      if (attempt === 3) {
        console.error(`  BMLT fetch failed (page ${pageNum}): ${err.message}`);
        return [];
      }
      await sleep(3000 * attempt);
    }
  }
}

async function importMeetings(supabase) {
  console.log("=== NA meetings (BMLT aggregator) ===");
  const PAGE_SIZE = 2000;
  const groups = new Map();
  let pageNum = 1;
  let fetched = 0;

  for (;;) {
    const rows = await fetchBmltPage(pageNum, PAGE_SIZE);
    if (rows.length === 0) break;
    fetched += rows.length;

    for (const m of rows) {
      const nation = (m.location_nation ?? "").trim().toUpperCase();
      const state = normalizeState(m.location_province);
      const city = (m.location_municipality ?? "").trim();
      const name = (m.meeting_name ?? "").trim();
      if (!state || !city || !name) continue;
      if (nation && !["US", "USA", "UNITED STATES"].includes(nation)) continue;

      const key = `${name}|${city}|${state}`;
      const day = WEEKDAYS[Number(m.weekday_tinyint)] ?? "";
      const time = formatTime(m.start_time);
      const schedule = day && time ? `${day} ${time}` : null;

      const existing = groups.get(key);
      if (existing) {
        if (schedule && !existing.schedules.includes(schedule)) {
          existing.schedules.push(schedule);
        }
        continue;
      }

      const formats = (m.formats ?? "").split(",");
      const formatNotes = [
        formats.includes("O") && "open to anyone",
        formats.includes("C") && "members/prospective members",
        formats.includes("VM") && "virtual option",
        formats.includes("WC") && "wheelchair accessible",
      ].filter(Boolean);

      groups.set(key, {
        schedules: schedule ? [schedule] : [],
        venue: (m.location_text ?? "").trim(),
        row: {
          name: name.slice(0, 200),
          type: "meeting",
          address: [m.location_text, m.location_street]
            .map((v) => (v ?? "").trim())
            .filter(Boolean)
            .join(", ") || null,
          city,
          state,
          zip_code: (m.location_postal_code_1 ?? "").trim() || null,
          phone: (m.contact_phone_1 ?? "").trim() || null,
          website: (m.virtual_meeting_link ?? "").trim() || null,
          accepts_medicaid: false,
          accepts_medicare: false,
          accepts_private_insurance: false,
          low_cost: true,
          formatNotes,
        },
      });
    }

    console.log(`page ${pageNum}: ${rows.length} meetings (US groups so far: ${groups.size})`);
    pageNum += 1;
    await sleep(500);
  }

  const finalRows = [...groups.values()].map(({ schedules, row }) => {
    const { formatNotes, ...rest } = row;
    const noteParts = [
      "NA (Narcotics Anonymous) peer support meeting — free to attend",
      schedules.length > 0 && `Meets: ${schedules.slice(0, 7).join("; ")}`,
      formatNotes.length > 0 && formatNotes.join(", "),
    ].filter(Boolean);
    return { ...rest, notes: noteParts.join(". ").slice(0, 500) };
  });

  console.log(`Fetched ${fetched} meetings worldwide; importing ${finalRows.length} US groups…`);
  const loaded = await batchedUpsert(supabase, finalRows, "NA");
  return loaded;
}

// ---------------------------------------------------------------------------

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

  const scope = (process.argv[2] ?? "all").toLowerCase();
  if (scope === "all" || scope === "meetings") await importMeetings(supabase);
  if (scope === "all" || scope === "crisis") await importCrisis(supabase);

  const { count } = await supabase
    .from("resources")
    .select("id", { count: "exact", head: true });
  console.log(`\nDone. resources table now holds ${count} entries.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
