import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { gradeSignalFromPrice } from "@/lib/signals";
import type { Signal } from "@/lib/types";

function assertScannerAuth(request: Request) {
  const expected = process.env.LOTCUE_SCANNER_SECRET;
  if (!expected) return false;
  const header = request.headers.get("x-lotcue-secret");
  return header === expected;
}

/**
 * Body: { prices: { EURUSD: 1.0842, GBPUSD: 1.2651 } }
 * Grades open signals using provided mid prices from MT4/scanner.
 */
export async function POST(request: Request) {
  if (!assertScannerAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const prices = (body?.prices ?? {}) as Record<string, number>;

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("signals")
      .select("*")
      .eq("status", "open");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const updates: Array<{ id: string; status: string }> = [];

    for (const row of (data ?? []) as Signal[]) {
      const mid = prices[row.symbol];
      if (typeof mid !== "number" || Number.isNaN(mid)) {
        // Still expire by time even without a price
        if (new Date(row.expires_at).getTime() <= Date.now()) {
          updates.push({ id: row.id, status: "expired" });
        }
        continue;
      }

      const next = gradeSignalFromPrice(row, mid);
      if (next !== "open") {
        updates.push({ id: row.id, status: next });
      }
    }

    for (const update of updates) {
      await supabase
        .from("signals")
        .update({
          status: update.status,
          closed_at: new Date().toISOString(),
          outcome_r:
            update.status === "hit_tp"
              ? 1
              : update.status === "hit_sl"
                ? -1
                : null,
        })
        .eq("id", update.id);

      if (update.status === "hit_tp" || update.status === "hit_sl") {
        await supabase.from("signal_grades").upsert({
          signal_id: update.id,
          method: "price_snapshot",
          notes: `Graded as ${update.status}`,
        });
      }
    }

    return NextResponse.json({ graded: updates.length, updates });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
