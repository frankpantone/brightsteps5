import Link from "next/link";

type Props = {
  name: string;
  role: string;
  description: string;
  href: string;
  cta: string;
  accent: "forest" | "mist";
  emoji: string;
};

export default function AgentCard({
  name,
  role,
  description,
  href,
  cta,
  accent,
  emoji,
}: Props) {
  const accentClasses =
    accent === "forest"
      ? {
          badge: "bg-forest-100 text-forest-700",
          avatar: "bg-forest-100",
          button: "bg-forest-600 hover:bg-forest-700",
        }
      : {
          badge: "bg-mist-100 text-mist-600",
          avatar: "bg-mist-100",
          button: "bg-mist-500 hover:bg-mist-600",
        };

  return (
    <div className="flex flex-col rounded-3xl border border-cream-200 bg-white p-8 shadow-soft">
      <div className="flex items-center gap-4">
        <div
          aria-hidden
          className={`flex size-14 items-center justify-center rounded-2xl text-3xl ${accentClasses.avatar}`}
        >
          {emoji}
        </div>
        <div>
          <h3 className="text-xl font-bold text-ink-900">{name}</h3>
          <span
            className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${accentClasses.badge}`}
          >
            {role}
          </span>
        </div>
      </div>
      <p className="mt-4 flex-1 text-ink-500">{description}</p>
      <Link
        href={href}
        className={`mt-6 inline-block rounded-xl px-5 py-3 text-center font-semibold text-white shadow-soft transition ${accentClasses.button}`}
      >
        {cta}
      </Link>
    </div>
  );
}
