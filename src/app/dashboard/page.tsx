import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SignalCard } from "@/components/SignalCard";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Signal } from "@/lib/types";

async function SignalFeed() {
  let signals: Signal[] = [];
  let error: string | undefined;

  try {
    const supabase = createAdminClient();
    const { data, error: queryError } = await supabase
      .from("signals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (queryError) {
      error = queryError.message;
    } else {
      signals = (data ?? []) as Signal[];
    }
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Could not reach Lotcue API. Configure Supabase env first.";
  }

  const openCount = signals.filter((s) => s.status === "open").length;
  const closedCount = signals.length - openCount;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">
            Live setups and history — open, hit TP/SL, or expired — whether you
            took the trade or not.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm text-muted">
          <span className="border border-border bg-card/80 px-3 py-1">
            {openCount} open
          </span>
          <span className="border border-border bg-card/80 px-3 py-1">
            {closedCount} closed
          </span>
          <span className="border border-border bg-card/80 px-3 py-1">
            {signals.length} total
          </span>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm leading-6 text-muted">
          <p className="font-medium text-foreground">Setup needed</p>
          <p className="mt-2">{error}</p>
          <p className="mt-3">
            Copy <code className="font-mono">.env.example</code> to{" "}
            <code className="font-mono">.env.local</code>, create a Supabase
            project, run <code className="font-mono">supabase/schema.sql</code>,
            then restart <code className="font-mono">npm run dev</code>.
          </p>
        </div>
      ) : null}

      {!error && signals.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted">
          No signals yet. Once the MT4 scanner posts, open and graded history
          will show here.
        </div>
      ) : null}

      <div className="mt-6 grid gap-4">
        {signals.map((signal) => (
          <SignalCard key={signal.id} signal={signal} />
        ))}
      </div>
    </>
  );
}

function SignalFeedFallback() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-muted">Loading signal history…</p>
      </div>
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-10 pt-8 sm:pt-10">
      <div className="mb-10">
        <SiteHeader />
      </div>
      <div className="flex-1">
        <Suspense fallback={<SignalFeedFallback />}>
          <SignalFeed />
        </Suspense>
      </div>
    </main>
  );
}
