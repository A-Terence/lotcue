import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";

const preview = [
  {
    direction: "BUY",
    symbol: "EURUSD",
    timeframe: "M15",
    status: "open",
    statusClass: "bg-accent-soft text-accent",
    entry: "1.0850 – 1.0855",
    sl: "1.0820",
    tp: "1.0900",
  },
  {
    direction: "SELL",
    symbol: "XAUUSD",
    timeframe: "M15",
    status: "hit tp",
    statusClass: "bg-emerald-500/15 text-emerald-300",
    entry: "2341 – 2343",
    sl: "2352",
    tp: "2320",
  },
];

export default function HomePage() {
  return (
    <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-10 pt-8 sm:pt-10">
      <div className="lotcue-rise">
        <SiteHeader />
      </div>

      <section className="mt-36 grid items-start gap-10 sm:mt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <div className="lotcue-rise">
          <div className="mb-6 flex items-center gap-4">
            <Image
              src="/lotcue-mark.png"
              alt=""
              width={72}
              height={72}
              className="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]"
              priority
            />
            <p className="text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
              lotcue
            </p>
          </div>
          <h1 className="max-w-md text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Signals you can{" "}
            <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
              actually follow
            </span>
          </h1>
          <div className="mt-8">
            <Link
              href="/dashboard"
              className="inline-flex rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-[var(--cta-fg)] transition hover:brightness-110"
            >
              Open dashboard
            </Link>
          </div>
          <p className="mt-8 text-xs tracking-wide text-muted/80">
            Web app · Telegram · Mobile later
          </p>
        </div>

        <div className="lotcue-rise-delay relative">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,rgba(47,227,164,0.12),transparent_65%)]"
          />
          <div className="overflow-hidden border border-border bg-card/90 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="divide-y divide-border">
              {preview.map((row) => (
                <div key={row.symbol} className="px-4 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted">{row.timeframe}</p>
                      <p className="text-base font-semibold tracking-tight text-foreground">
                        {row.direction} {row.symbol}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${row.statusClass}`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-muted">Entry</dt>
                      <dd className="font-mono text-foreground">{row.entry}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">SL</dt>
                      <dd className="font-mono text-foreground">{row.sl}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">TP</dt>
                      <dd className="font-mono text-foreground">{row.tp}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
