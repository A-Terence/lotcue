import type { Signal } from "@/lib/types";

const statusStyles: Record<string, string> = {
  open: "bg-accent-soft text-accent",
  hit_tp: "bg-accent-soft text-accent",
  hit_sl: "bg-red-500/15 text-danger",
  expired: "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] text-muted",
  cancelled: "bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] text-muted",
};

export function SignalCard({ signal }: { signal: Signal }) {
  return (
    <article className="border border-border bg-card/80 p-5 backdrop-blur transition hover:border-accent/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{signal.timeframe}</p>
          <h2 className="text-xl font-semibold tracking-tight">
            {signal.direction.toUpperCase()} {signal.symbol}
          </h2>
        </div>
        <span
          className={`px-3 py-1 text-xs font-medium uppercase tracking-wide ${statusStyles[signal.status] ?? statusStyles.open}`}
        >
          {signal.status.replaceAll("_", " ")}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-muted">Entry</dt>
          <dd className="font-mono text-foreground">
            {signal.entry_low} – {signal.entry_high}
          </dd>
        </div>
        <div>
          <dt className="text-muted">SL</dt>
          <dd className="font-mono text-foreground">{signal.stop_loss}</dd>
        </div>
        <div>
          <dt className="text-muted">TP</dt>
          <dd className="font-mono text-foreground">{signal.take_profit}</dd>
        </div>
        <div>
          <dt className="text-muted">Created</dt>
          <dd className="font-mono text-xs text-foreground">
            {new Date(signal.created_at).toLocaleString()}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-sm leading-6 text-muted">{signal.reason}</p>
    </article>
  );
}
