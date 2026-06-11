import type { Metadata } from "next";
import Link from "next/link";
import AdminTable from "@/components/AdminTable";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [users, intakes, plans, resources, flags] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("intake_forms").select("id", { count: "exact", head: true }),
    supabase
      .from("recovery_plans")
      .select("id", { count: "exact", head: true }),
    supabase.from("resources").select("id", { count: "exact", head: true }),
    supabase
      .from("safety_flags")
      .select("id, user_id, session_id, flag_type, severity, message, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const stats = [
    { label: "Users", value: users.count ?? 0, href: "/admin/users" },
    { label: "Intake forms", value: intakes.count ?? 0, href: "/admin/users" },
    { label: "Recovery plans", value: plans.count ?? 0, href: "/admin/users" },
    {
      label: "Resources",
      value: resources.count ?? 0,
      href: "/admin/resources",
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-ink-900">Admin overview</h1>
        <p className="mt-1 text-ink-500">
          Internal BrightSteps team tools. Handle this data with care — it
          belongs to people in vulnerable moments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-cream-200 bg-white p-6 shadow-soft transition hover:shadow-lifted"
          >
            <p className="text-sm font-medium text-ink-500">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold text-forest-700">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold text-ink-900">
          Recent safety flags
        </h2>
        <p className="mb-4 text-sm text-ink-500">
          Conversations where crisis language was detected. Full conversation
          review tooling is coming; for now this is a monitoring placeholder.
        </p>
        <AdminTable
          headers={["When", "Type", "Severity", "Message excerpt"]}
          emptyMessage="No safety flags — that's good news."
          rows={(flags.data ?? []).map((flag) => [
            new Date(flag.created_at).toLocaleString(),
            flag.flag_type ?? "—",
            <span
              key="severity"
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                flag.severity === "critical"
                  ? "bg-red-50 text-red-700"
                  : "bg-sand-200 text-ink-700"
              }`}
            >
              {flag.severity ?? "—"}
            </span>,
            <span key="msg" className="line-clamp-2 max-w-md">
              {flag.message ?? "—"}
            </span>,
          ])}
        />
      </section>
    </div>
  );
}
