import Link from "next/link";

type Props = {
  emoji?: string;
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
};

export default function EmptyState({
  emoji = "🌱",
  title,
  description,
  ctaHref,
  ctaLabel,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-cream-200 bg-white p-12 text-center shadow-soft">
      <span aria-hidden className="text-4xl">
        {emoji}
      </span>
      <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
      <p className="max-w-sm text-sm text-ink-500">{description}</p>
      {ctaHref && ctaLabel && (
        <Link
          href={ctaHref}
          className="mt-2 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-forest-700"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
