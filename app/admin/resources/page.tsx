import type { Metadata } from "next";
import AdminResourceForm from "@/components/AdminResourceForm";
import { createClient } from "@/utils/supabase/server";
import { RESOURCE_TYPE_LABELS, type Resource } from "@/lib/types";
import {
  createResource,
  updateResource,
  deleteResource,
} from "./actions";

export const metadata: Metadata = { title: "Admin — resources" };

export default async function AdminResourcesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("resources")
    .select("*")
    .order("state")
    .order("name");
  const resources = (data ?? []) as Resource[];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-ink-900">Resource database</h1>
        <p className="mt-1 text-ink-500">
          {resources.length} resource(s). Changes go live on the public search
          immediately.
        </p>
      </div>

      <details className="rounded-2xl border border-forest-200 bg-forest-50 p-6 open:bg-white">
        <summary className="cursor-pointer font-semibold text-forest-700">
          + Add a new resource
        </summary>
        <div className="mt-5">
          <AdminResourceForm action={createResource} submitLabel="Add resource" />
        </div>
      </details>

      <div className="space-y-4">
        {resources.map((resource) => (
          <details
            key={resource.id}
            className="rounded-2xl border border-cream-200 bg-white p-5 shadow-soft"
          >
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span>
                <span className="font-semibold text-ink-900">
                  {resource.name}
                </span>
                <span className="ml-3 text-sm text-ink-500">
                  {RESOURCE_TYPE_LABELS[resource.type] ?? resource.type} ·{" "}
                  {[resource.city, resource.state].filter(Boolean).join(", ")}
                </span>
              </span>
              <span className="text-sm font-medium text-forest-600">
                Edit ▾
              </span>
            </summary>
            <div className="mt-5 border-t border-cream-200 pt-5">
              <AdminResourceForm
                action={updateResource}
                resource={resource}
                submitLabel="Save changes"
              />
              <form action={deleteResource} className="mt-3">
                <input type="hidden" name="id" value={resource.id} />
                <button
                  type="submit"
                  className="text-sm font-medium text-red-600 hover:underline"
                >
                  Delete this resource
                </button>
              </form>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
