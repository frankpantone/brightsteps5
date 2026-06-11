import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient } from "@/utils/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <>
      <Navbar />
      <div className="border-b border-cream-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 text-sm font-medium">
          <span className="rounded-full bg-mist-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-mist-600">
            Admin
          </span>
          <Link href="/admin" className="text-ink-700 hover:text-forest-600">
            Overview
          </Link>
          <Link
            href="/admin/users"
            className="text-ink-700 hover:text-forest-600"
          >
            Users
          </Link>
          <Link
            href="/admin/resources"
            className="text-ink-700 hover:text-forest-600"
          >
            Resources
          </Link>
        </div>
      </div>
      <main className="flex-1 px-4 py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </>
  );
}
