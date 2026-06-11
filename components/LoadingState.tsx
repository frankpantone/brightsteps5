export default function LoadingState({
  label = "Loading…",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-cream-200 bg-white p-12 text-center shadow-soft"
    >
      <span className="size-8 animate-spin rounded-full border-[3px] border-forest-200 border-t-forest-600" />
      <p className="text-sm text-ink-500">{label}</p>
    </div>
  );
}
