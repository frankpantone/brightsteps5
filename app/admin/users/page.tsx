import type { Metadata } from "next";
import AdminTable from "@/components/AdminTable";
import { createClient } from "@/utils/supabase/server";
import { intakeLabel } from "@/lib/intakeOptions";

export const metadata: Metadata = { title: "Admin — users" };

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const [{ data: profiles }, { data: intakes }, { data: plans }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("intake_forms")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("recovery_plans")
        .select("id, user_id, title, summary, updated_at")
        .order("updated_at", { ascending: false }),
    ]);

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-3xl font-bold text-ink-900">Users</h1>
        <p className="mb-6 mt-1 text-ink-500">
          {profiles?.length ?? 0} registered user(s).
        </p>
        <AdminTable
          headers={["Name", "Email", "Location", "Role", "Joined"]}
          rows={(profiles ?? []).map((profile) => [
            profile.first_name ?? "—",
            profile.email ?? "—",
            [profile.city, profile.state].filter(Boolean).join(", ") ||
              profile.zip_code ||
              "—",
            profile.role,
            new Date(profile.created_at).toLocaleDateString(),
          ])}
        />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-ink-900">
          Submitted intake forms
        </h2>
        <AdminTable
          headers={[
            "Submitted",
            "Help type",
            "Substance",
            "Urgency",
            "Insurance",
            "Transportation",
            "Notes",
          ]}
          rows={(intakes ?? []).map((intake) => [
            new Date(intake.created_at).toLocaleDateString(),
            intakeLabel("help_type", intake.help_type),
            intakeLabel("substance_type", intake.substance_type),
            intakeLabel("urgency", intake.urgency),
            intakeLabel("insurance_type", intake.insurance_type),
            intakeLabel("transportation_need", intake.transportation_need),
            <span key="notes" className="line-clamp-2 max-w-xs">
              {intake.notes ?? "—"}
            </span>,
          ])}
        />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-ink-900">Recovery plans</h2>
        <AdminTable
          headers={["Title", "Summary", "Last updated"]}
          rows={(plans ?? []).map((plan) => [
            plan.title ?? "—",
            <span key="summary" className="line-clamp-2 max-w-md">
              {plan.summary ?? "—"}
            </span>,
            new Date(plan.updated_at).toLocaleDateString(),
          ])}
        />
      </section>
    </div>
  );
}
