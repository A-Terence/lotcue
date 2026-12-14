import { Suspense } from "react";
import Link from "next/link";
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

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/" className="text-sm text-muted hover:text-foreground">
            ← Lotcue
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Signal desk
          </h1>
          <p className="mt-2 text-sm text-muted">
            Live and recent setups from your MT4 scanner.
          </p>
        </div>
        <div className="rounded-full border border-border bg-card px-3 py-1 text-sm text-muted">
          {signals.length} shown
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
          No signals yet. Once the MT4 scanner posts to{" "}
          <code className="font-mono">/api/signals</code>, they will show here.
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
        <Link href="/" className="text-sm text-muted hover:text-foreground">
          ← Lotcue
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Signal desk
        </h1>
        <p className="mt-2 text-sm text-muted">Loading signals…</p>
      </div>
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <Suspense fallback={<SignalFeedFallback />}>
        <SignalFeed />
      </Suspense>
    </main>
  );
}
