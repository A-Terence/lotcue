import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSignalSchema, normalizeCreateSignal } from "@/lib/signals";
import { broadcastSignal } from "@/lib/telegram";
import type { Signal } from "@/lib/types";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function assertScannerAuth(request: Request) {
  const expected = process.env.LOTCUE_SCANNER_SECRET;
  if (!expected) return false;
  const header = request.headers.get("x-lotcue-secret");
  return header === expected;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);

    const supabase = createAdminClient();
    let query = supabase
      .from("signals")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ signals: data ?? [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!assertScannerAuth(request)) {
    return unauthorized();
  }

  try {
    const body = await request.json();
    const parsed = createSignalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const payload = normalizeCreateSignal(parsed.data);
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("signals")
      .insert(payload)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Insert failed" },
        { status: 500 },
      );
    }

    const signal = data as Signal;
    const telegram = await broadcastSignal(signal).catch((err) => ({
      sent: 0,
      skipped: true as const,
      error: err instanceof Error ? err.message : "telegram_failed",
    }));

    return NextResponse.json({ signal, telegram }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
