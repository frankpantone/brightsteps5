import Link from "next/link";

type Props = {
  href: string;
  title: string;
  description: string;
  emoji: string;
  urgent?: boolean;
};

export default function DashboardActionCard({
  href,
  title,
  description,
  emoji,
  urgent,
}: Props) {
  return (
    <Link
      href={href}
      className={`group flex items-start gap-4 rounded-2xl border p-5 shadow-soft transition hover:shadow-lifted ${
        urgent
          ? "border-mist-200 bg-mist-50"
          : "border-cream-200 bg-white hover:border-forest-200"
      }`}
    >
      <span aria-hidden className="text-2xl">
        {emoji}
      </span>
      <span>
        <span className="block font-semibold text-ink-900 group-hover:text-forest-700">
          {title}
        </span>
        <span className="mt-0.5 block text-sm text-ink-500">{description}</span>
      </span>
    </Link>
  );
}
