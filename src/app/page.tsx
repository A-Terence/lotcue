import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16">
      <div className="mb-10 inline-flex w-fit items-center rounded-full border border-border bg-card px-3 py-1 text-sm text-muted">
        Lotcue · forex signal desk
      </div>

      <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
        Lotcue
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        MT4 scanner finds setups. Lotcue stores them, grades outcomes, and pushes
        entry / SL / TP alerts to Telegram and the web dashboard. You trade
        manually first.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/dashboard"
          className="rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          Open dashboard
        </Link>
        <a
          href="/api/health"
          className="rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground"
        >
          API health
        </a>
      </div>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Scanner",
            body: "MT4 EA watches pairs and posts signals with a shared secret.",
          },
          {
            title: "Alerts",
            body: "Telegram + web get entry zone, stop loss, take profit, and reason.",
          },
          {
            title: "Outcomes",
            body: "Signals auto-grade to hit TP / hit SL / expired from price updates.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <h2 className="text-base font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
