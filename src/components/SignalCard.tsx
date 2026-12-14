import type { Signal } from "@/lib/types";

const statusStyles: Record<string, string> = {
  open: "bg-accent-soft text-accent",
  hit_tp: "bg-emerald-100 text-emerald-800",
  hit_sl: "bg-red-100 text-red-800",
  expired: "bg-stone-200 text-stone-700",
  cancelled: "bg-stone-200 text-stone-700",
};

export function SignalCard({ signal }: { signal: Signal }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{signal.timeframe}</p>
          <h2 className="text-xl font-semibold tracking-tight">
            {signal.direction.toUpperCase()} {signal.symbol}
          </h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${statusStyles[signal.status] ?? statusStyles.open}`}
        >
          {signal.status.replaceAll("_", " ")}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-muted">Entry</dt>
          <dd className="font-mono">
            {signal.entry_low} – {signal.entry_high}
          </dd>
        </div>
        <div>
          <dt className="text-muted">SL</dt>
          <dd className="font-mono">{signal.stop_loss}</dd>
        </div>
        <div>
          <dt className="text-muted">TP</dt>
          <dd className="font-mono">{signal.take_profit}</dd>
        </div>
        <div>
          <dt className="text-muted">Created</dt>
          <dd className="font-mono text-xs">
            {new Date(signal.created_at).toLocaleString()}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-sm leading-6 text-muted">{signal.reason}</p>
    </article>
  );
}
