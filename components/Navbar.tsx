import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { signout } from "@/app/auth/actions";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-forest-700">
          Bright<span className="text-forest-400">Steps</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-ink-700 md:flex">
          <Link href="/resources" className="hover:text-forest-600">
            Find help
          </Link>
          <Link href="/family" className="hover:text-forest-600">
            For families
          </Link>
          {user && (
            <>
              <Link href="/kai" className="hover:text-forest-600">
                Talk to Kai
              </Link>
              <Link href="/nia" className="hover:text-forest-600">
                Plan with Nia
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-forest-700"
              >
                Dashboard
              </Link>
              <form action={signout}>
                <button
                  type="submit"
                  className="text-sm font-medium text-ink-500 hover:text-ink-900"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-ink-700 hover:text-forest-600"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-forest-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-forest-700"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
